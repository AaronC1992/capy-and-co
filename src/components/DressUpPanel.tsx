import { useState } from 'react'
import type { Dispatch } from 'react'
import { BRACELETS, CLIP_KINDS, GLASSES, HATS, HEADBANDS, MAX_CLIPS, NECKLACES, OUTFITS, SHOES } from '../game/model'
import type { ClipKind, Look, SalonAction, WearSlot } from '../game/model'
import { clipAt, nextClipSpot } from '../game/accessories'
import { BRACELET_LABELS, CLIP_LABELS, GLASSES_LABELS, HAT_LABELS, HEADBAND_LABELS, NECKLACE_LABELS, WearableIcon } from './Accessories'
import { OUTFIT_LABELS, OutfitIcon } from './Outfit'
import { SHOE_LABELS, ShoeIcon } from './Shoes'
import { Capybara } from './Capybara'

interface Section { slot: WearSlot; title: string; items: readonly string[]; labels: Record<string, string> }

const WEAR_SECTIONS: Section[] = [
  { slot: 'bracelet', title: 'Bracelets', items: BRACELETS, labels: BRACELET_LABELS },
  { slot: 'necklace', title: 'Necklaces', items: NECKLACES, labels: NECKLACE_LABELS },
  { slot: 'hat', title: 'Hats', items: HATS, labels: HAT_LABELS },
  { slot: 'glasses', title: 'Glasses', items: GLASSES, labels: GLASSES_LABELS },
  { slot: 'headband', title: 'Headbands', items: HEADBANDS, labels: HEADBAND_LABELS },
]

interface WearProps {
  look: Look
  onWear: () => void
  dispatch: Dispatch<SalonAction>
}

interface Props extends WearProps {
  name: string
  clip: ClipKind | null
  onClip: (clip: ClipKind | null) => void
}

function wearSection({ slot, title, items, labels }: Section, { look, onWear, dispatch }: WearProps) {
  return <section key={slot} aria-label={title}>
    <h3 className="accessory-heading">{title}</h3>
    <div className="wear-grid">{items.filter(item => item !== 'none').map(item => {
      const worn = look[slot] === item
      return <button key={item} className={`tool-button ${worn ? 'selected' : ''}`} aria-pressed={worn} onClick={() => {
        dispatch({ type: 'wear', slot, item: worn ? 'none' : item })
        onWear()
      }}>
        <WearableIcon slot={slot} item={item} />
        <span className="tool-label">{labels[item]}</span>
      </button>
    })}</div>
  </section>
}

export type Furniture = 'wardrobe' | 'dresser'

export const FURNITURE_SHELVES: Record<Furniture, { verb: string; label: string; categories: string[] }> = {
  wardrobe: { verb: 'Dress', label: 'Wardrobe category', categories: ['Outfits', 'Hats', 'Shoes'] },
  dresser: { verb: 'Accessorize', label: 'Dresser category', categories: ['Clips', ...WEAR_SECTIONS.filter(section => section.slot !== 'hat').map(section => section.title)] },
}

export function Wardrobe({ furniture, ...props }: Props & { furniture: Furniture }) {
  const { verb, label, categories } = FURNITURE_SHELVES[furniture]
  const [category, setCategory] = useState(categories[0])
  return <div className="wardrobe-browser">
    <div className="wardrobe-toolbar">
      <span className="roster-portrait"><Capybara look={props.look} graphics="low" aria-hidden="true" /></span>
      <label>{verb} {props.name}<select aria-label={label} value={category} onChange={event => setCategory(event.target.value)}>
        {categories.map(title => <option key={title}>{title}</option>)}
      </select></label>
    </div>
    <div className="wardrobe-shelf" key={category}><DressUpPanel {...props} category={category} /></div>
  </div>
}

export function DressUpPanel({ look, name, clip, onClip, onWear, dispatch, category }: Props & { category: string }) {
  const full = look.clips.length >= MAX_CLIPS
  // Picking a clip puts one on a free spot right away, and taps on the capybara add more of it. Tapping the clip in
  // hand again puts it down, so friends can be dragged around the room.
  function pickClip(kind: ClipKind) {
    if (clip === kind) return onClip(null)
    onClip(kind)
    if (full) return
    dispatch({ type: 'clips', clips: [...look.clips, clipAt(look, kind, nextClipSpot(look))] })
    onWear()
  }
  if (category === 'Clips') return <div className="accessory-panel">
    <h3>Clips and cuties</h3>
    {full && <p role="status">{name} has reached the limit of {MAX_CLIPS} clips.</p>}
    <div className="wear-grid" role="group" aria-label="Clips">{CLIP_KINDS.map((kind) =>
      <button key={kind} className={`tool-button ${clip === kind ? 'selected' : ''}`} aria-pressed={clip === kind} onClick={() => pickClip(kind)}>
        <WearableIcon slot="clip" item={kind} /><span className="tool-label">{CLIP_LABELS[kind]}</span>
      </button>,
    )}</div>
  </div>
  if (category === 'Outfits') return <div className="accessory-panel">
    <h3 className="accessory-heading">Outfits</h3>
    <div className="outfit-grid">{OUTFITS.map((item) =>
      <button key={item} className={`tool-button ${look.outfit === item ? 'selected' : ''}`} aria-pressed={look.outfit === item} onClick={() => { dispatch({ type: 'outfit', outfit: item }); onWear() }}>
        <OutfitIcon outfit={item} /><span className="tool-label">{OUTFIT_LABELS[item]}</span>
      </button>,
    )}</div>
  </div>
  if (category === 'Shoes') return <section className="accessory-panel" aria-label="Shoes">
    <h3 className="accessory-heading">Shoes</h3>
    <div className="wear-grid">{SHOES.filter(pair => pair !== 'none').map(pair => {
      const worn = look.shoes === pair
      return <button key={pair} className={`tool-button ${worn ? 'selected' : ''}`} aria-pressed={worn} onClick={() => {
        dispatch({ type: 'wear', slot: 'shoes', item: worn ? 'none' : pair })
        onWear()
      }}>
        <ShoeIcon pair={pair} /><span className="tool-label">{SHOE_LABELS[pair]}</span>
      </button>
    })}</div>
  </section>
  return <div className="accessory-panel">{WEAR_SECTIONS.filter(section => section.title === category).map(section => wearSection(section, { look, onWear, dispatch }))}</div>
}
