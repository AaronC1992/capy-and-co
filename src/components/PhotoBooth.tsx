import { useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { CHARACTERS } from '../game/model'
import type { CharacterId, Looks } from '../game/model'
import type { Sound } from '../game/audio'
import type { Point } from '../game/hair'
import {
  BACKGROUNDS, CAPTION_STYLES, castOf, dropSticker, EFFECTS, FACES, FILTERS, flipSticker, FRAMES, groupName, isOnPicture, MAX_CAPTION, MAX_CAST, MAX_STICKERS,
  nextStickerSpot, placeSticker, raiseSticker, removeSticker, resizeSticker, rotateCast, setCaption, setFace, STICKER_KINDS, stickerAt, toggleCast, turnSticker,
} from '../game/photoBooth'
import type { Scene, StickerKind } from '../game/photoBooth'
import { Capybara } from './Capybara'
import { Icon } from './Icon'
import {
  BACKGROUND_LABELS, BackgroundIcon, CAPTION_LABELS, CaptionIcon, EFFECT_LABELS, EffectIcon, FACE_LABELS, FILTER_LABELS, FilterIcon, FRAME_LABELS, FrameIcon,
  PhotoScene, STICKER_LABELS, StickerIcon,
} from './PhotoScene'
import type { LiftedSticker } from './PhotoScene'

// How long the camera flash shows before the picture goes to the gallery.
const FLASH_MS = 450
// One turn of a sticker's turn buttons, and how much one tap makes it bigger or smaller.
const TURN_STEP = 15
const GROW = 1.25

export const BOOTH_TABS = [
  { id: 'friends', label: 'Friends' },
  { id: 'backdrops', label: 'Backdrops' },
  { id: 'stickers', label: 'Stickers' },
  { id: 'frames', label: 'Frames' },
  { id: 'filters', label: 'Filters' },
  { id: 'words', label: 'Words' },
] as const
export type BoothTab = typeof BOOTH_TABS[number]['id']

const nameOf = (id: CharacterId) => CHARACTERS.find((c) => c.id === id)!.name
const tintOf = (id: CharacterId) => CHARACTERS.find((c) => c.id === id)!.backdrop

function tiles<T extends string>(items: readonly T[], chosen: (item: T) => boolean, label: Record<T, string>, icon: (item: T) => ReactNode, pick: (item: T) => void) {
  return items.map((item) => <button key={item} className={`tool-button ${chosen(item) ? 'selected' : ''}`} aria-pressed={chosen(item)} onClick={() => pick(item)}>
    {icon(item)}<span className="tool-label">{label[item]}</span>
  </button>)
}

interface ControlsProps {
  looks: Looks
  // The friend whose picture it is, who stays in it if the scene does not name anybody.
  active: CharacterId
  scene: Scene
  tab: BoothTab
  sticker: StickerKind
  // The sticker being edited, if any.
  selected: number | null
  onTab: (tab: BoothTab) => void
  onScene: (scene: Scene) => void
  onSticker: (kind: StickerKind) => void
  onSelect: (index: number | null) => void
  onSound: (sound: Sound) => void
}

type PanelProps = Pick<ControlsProps, 'looks' | 'active' | 'scene' | 'onScene' | 'onSound'>

function FriendsPanel({ looks, active, scene, onScene, onSound }: PanelProps) {
  const [target, setTarget] = useState<CharacterId | null>(null)
  const cast = castOf(scene, active)
  // Faces go to one friend only while that friend is still in the picture.
  const who = cast.find((member) => member.id === target)?.id ?? null
  const shown = who ?? cast[0].id
  function change(next: Scene, sound: Sound) {
    onScene(next)
    onSound(sound)
  }
  return <>
    <section aria-label="Friends in the picture"><h3>Friends in the picture ({cast.length} of {MAX_CAST})</h3>
      <div className="booth-grid">
        {CHARACTERS.map(({ id, name, backdrop }) => {
          const inPicture = cast.some((member) => member.id === id)
          return <button key={id} className={`tool-button ${inPicture ? 'selected' : ''}`} aria-pressed={inPicture} disabled={inPicture ? cast.length === 1 : cast.length >= MAX_CAST}
            onClick={() => change(toggleCast(scene, id, active), inPicture ? 'pop' : 'giggle')}>
            <span className="face-icon" style={{ background: backdrop }}><Capybara look={looks[id]} mood="happy" viewBox="160 215 180 130" aria-hidden="true" /></span>
            <span className="tool-label">{name}</span>
          </button>
        })}
      </div>
      <button className="text-button" disabled={cast.length < 2} onClick={() => change(rotateCast(scene, active), 'chime')}><Icon name="reset" size={17} /> Change places</button>
    </section>
    <section aria-label="Faces"><h3>Face</h3>
      {cast.length > 1 && <div className="booth-segment" role="group" aria-label="Who makes the face">
        <button className={who === null ? 'selected' : ''} aria-pressed={who === null} onClick={() => setTarget(null)}>Everyone</button>
        {cast.map((member) => <button key={member.id} className={who === member.id ? 'selected' : ''} aria-pressed={who === member.id} onClick={() => setTarget(member.id)}>{nameOf(member.id)}</button>)}
      </div>}
      <div className="booth-grid">
        {tiles(FACES, (item) => (who ? cast.filter((member) => member.id === who) : cast).every((member) => (member.face ?? scene.face) === item), FACE_LABELS,
          (item) => <span className="face-icon" style={{ background: tintOf(shown) }}><Capybara look={looks[shown]} mood={item} viewBox="160 215 180 130" aria-hidden="true" /></span>,
          (face) => change(setFace(scene, face, active, who ?? undefined), 'chime'))}
      </div>
    </section>
  </>
}

export function StickerEditor({ scene, index, onScene, onSelect, onSound }: Pick<ControlsProps, 'scene' | 'onScene' | 'onSelect' | 'onSound'> & { index: number }) {
  function edit(next: Scene) {
    onScene(next)
    onSound('pop')
  }
  return <section aria-label="Edit sticker" className="booth-editor"><h3>{STICKER_LABELS[scene.stickers[index].kind]}</h3>
    <div className="booth-actions">
      <button onClick={() => edit(resizeSticker(scene, index, GROW))}>Bigger</button>
      <button onClick={() => edit(resizeSticker(scene, index, 1 / GROW))}>Smaller</button>
      <button onClick={() => edit(turnSticker(scene, index, -TURN_STEP))}>Turn left</button>
      <button onClick={() => edit(turnSticker(scene, index, TURN_STEP))}>Turn right</button>
      <button onClick={() => edit(flipSticker(scene, index))}>Flip</button>
      <button onClick={() => { edit(raiseSticker(scene, index)); onSelect(scene.stickers.length - 1) }}>To front</button>
      <button onClick={() => { edit(removeSticker(scene, index)); onSelect(null) }}><Icon name="trash" size={15} /> Remove</button>
    </div>
  </section>
}

export function BoothControls({ looks, active, scene, tab, sticker, selected, onTab, onScene, onSticker, onSelect, onSound }: ControlsProps) {
  const tint = tintOf(castOf(scene, active)[0].id)
  const editing = selected !== null && scene.stickers[selected] ? selected : null
  function choose(next: Partial<Scene>) {
    onScene({ ...scene, ...next })
    onSound('chime')
  }
  // Picking a sticker sticks one on a free spot right away, and taps on the picture add more of it.
  function addSticker(kind: StickerKind) {
    onSticker(kind)
    if (scene.stickers.length >= MAX_STICKERS) return
    onScene(placeSticker(scene, kind, nextStickerSpot(scene.stickers)))
    onSelect(scene.stickers.length)
    onSound('pop')
  }
  function move(event: KeyboardEvent<HTMLDivElement>) {
    const at = BOOTH_TABS.findIndex(({ id }) => id === tab)
    const jumps: Record<string, number> = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: BOOTH_TABS.length - 1 }
    if (jumps[event.key] === undefined) return
    const next = (jumps[event.key] + BOOTH_TABS.length) % BOOTH_TABS.length
    event.preventDefault()
    onTab(BOOTH_TABS[next].id)
    document.getElementById(`booth-tab-${BOOTH_TABS[next].id}`)?.focus()
  }
  return <div className="booth-controls">
    <div className="booth-tabs" role="tablist" aria-label="Picture tools" onKeyDown={move}>
      {BOOTH_TABS.map(({ id, label }) => <button key={id} id={`booth-tab-${id}`} role="tab" className={`booth-tab ${tab === id ? 'selected' : ''}`} aria-selected={tab === id} aria-controls="booth-panel"
        tabIndex={tab === id ? 0 : -1} onClick={() => onTab(id)}>{label}</button>)}
    </div>
    <div className="booth-panel" id="booth-panel" role="tabpanel" aria-labelledby={`booth-tab-${tab}`}>
      {tab === 'friends' && <FriendsPanel looks={looks} active={active} scene={scene} onScene={onScene} onSound={onSound} />}
      {tab === 'backdrops' && <section aria-label="Backgrounds"><h3>Background</h3><div className="booth-grid">
        {tiles(BACKGROUNDS, (item) => scene.background === item, BACKGROUND_LABELS, (item) => <BackgroundIcon kind={item} tint={tint} />, (background) => choose({ background }))}
      </div></section>}
      {tab === 'stickers' && <>
        <section aria-label="Stickers"><h3>Stickers ({scene.stickers.length} of {MAX_STICKERS})</h3><div className="booth-grid">
          {tiles(STICKER_KINDS, (item) => sticker === item, STICKER_LABELS, (item) => <StickerIcon kind={item} />, addSticker)}
        </div>
        <button className="text-button" disabled={scene.stickers.length === 0} onClick={() => { choose({ stickers: [] }); onSelect(null) }}><Icon name="trash" size={17} /> Clear stickers</button></section>
        {editing !== null && <StickerEditor scene={scene} index={editing} onScene={onScene} onSelect={onSelect} onSound={onSound} />}
      </>}
      {tab === 'frames' && <section aria-label="Frames"><h3>Frame</h3><div className="booth-grid">
        {tiles(FRAMES, (item) => scene.frame === item, FRAME_LABELS, (item) => <FrameIcon kind={item} />, (frame) => choose({ frame }))}
      </div></section>}
      {tab === 'filters' && <>
        <section aria-label="Filters"><h3>Color look</h3><div className="booth-grid">
          {tiles(FILTERS, (item) => (scene.filter ?? 'none') === item, FILTER_LABELS, (item) => <FilterIcon kind={item} />, (filter) => choose({ filter }))}
        </div></section>
        <section aria-label="Effects"><h3>Effect</h3><div className="booth-grid">
          {tiles(EFFECTS, (item) => (scene.effect ?? 'none') === item, EFFECT_LABELS, (item) => <EffectIcon kind={item} />, (effect) => choose({ effect }))}
        </div></section>
      </>}
      {tab === 'words' && <>
        <section aria-label="Words"><h3>Words on the picture</h3>
          <input className="booth-input" type="text" maxLength={MAX_CAPTION} aria-label="Words on the picture" placeholder="Write something sweet" value={scene.caption ?? ''}
            onChange={(event) => onScene(setCaption(scene, event.target.value))} />
          <button className="text-button" disabled={!scene.caption} onClick={() => onScene(setCaption(scene, ''))}><Icon name="trash" size={17} /> Clear words</button>
        </section>
        <section aria-label="Word styles"><h3>Style</h3><div className="booth-grid">
          {tiles(CAPTION_STYLES, (item) => (scene.captionStyle ?? 'script') === item, CAPTION_LABELS, (item) => <CaptionIcon style={item} />, (captionStyle) => choose({ captionStyle }))}
        </div>
        {scene.frame === 'polaroid' && <p className="booth-status">The snapshot frame writes the words in its own label.</p>}</section>
      </>}
    </div>
  </div>
}

interface BoothProps {
  looks: Looks
  active: CharacterId
  scene: Scene
  onScene: (scene: Scene) => void
  onSound: (sound: Sound) => void
  onSnap: () => void
}

interface Grab extends LiftedSticker { pointer: number; dx: number; dy: number }

export function PhotoBooth({ looks, active, scene, onScene, onSound, onSnap }: BoothProps) {
  const [tab, setTab] = useState<BoothTab>('friends')
  const [sticker, setSticker] = useState<StickerKind>('heart')
  const [selected, setSelected] = useState<number | null>(null)
  const [grab, setGrab] = useState<Grab | null>(null)
  const [snapping, setSnapping] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const full = scene.stickers.length >= MAX_STICKERS
  const cast = castOf(scene, active)
  const lead = looks[cast[0].id]
  const others = useMemo(() => (scene.cast ?? []).slice(1).map((member) => looks[member.id]), [scene.cast, looks])
  const stickering = tab === 'stickers'

  function pointIn(event: PointerEvent<SVGSVGElement>): Point | null {
    const matrix = event.currentTarget.getScreenCTM()
    if (!matrix) return null
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    return { x: point.x, y: point.y }
  }
  function press(event: PointerEvent<SVGSVGElement>) {
    if (grab || snapping || !event.isPrimary) return
    const point = pointIn(event)
    if (!point) return
    const index = stickerAt(scene.stickers, point)
    if (index >= 0) {
      const { x, y } = scene.stickers[index]
      event.currentTarget.setPointerCapture(event.pointerId)
      setSelected(index)
      setGrab({ index, x, y, away: false, pointer: event.pointerId, dx: point.x - x, dy: point.y - y })
    } else if (stickering && !full) {
      onScene(placeSticker(scene, sticker, point))
      setSelected(scene.stickers.length)
      onSound('pop')
    } else {
      setSelected(null)
    }
  }
  function drag(event: PointerEvent<SVGSVGElement>) {
    if (!grab || event.pointerId !== grab.pointer) return
    const point = pointIn(event)
    if (!point) return
    const at = { x: point.x - grab.dx, y: point.y - grab.dy }
    setGrab({ ...grab, ...at, away: !isOnPicture(at) })
  }
  function release(event: PointerEvent<SVGSVGElement>) {
    if (!grab || event.pointerId !== grab.pointer) return
    const point = pointIn(event)
    const at = point ? { x: point.x - grab.dx, y: point.y - grab.dy } : grab
    onScene(dropSticker(scene, grab.index, at))
    if (!isOnPicture(at)) {
      onSound('pop')
      setSelected(null)
    }
    setGrab(null)
  }
  function snap() {
    if (snapping) return
    setSnapping(true)
    onSound('shutter')
    timer.current = setTimeout(onSnap, FLASH_MS)
  }
  return <div className="photo-booth">
    <div className="booth-stage">
      <div className="booth-picture" data-adding={stickering && !full}>
        <PhotoScene look={lead} others={others} scene={scene} lifted={grab ?? undefined} selected={stickering ? selected ?? undefined : undefined} role="img" aria-label={`${groupName(cast.map((member) => nameOf(member.id)))} in the photo booth`}
          onPointerDown={press} onPointerMove={drag} onPointerUp={release} onPointerCancel={() => setGrab(null)} />
        {snapping && <div className="booth-flash" aria-hidden="true" />}
      </div>
      <button className="primary-button snap-button" disabled={snapping} onClick={snap}><Icon name="camera" size={21} /> Snap! <Icon name="arrow" size={19} /></button>
      {full && <p className="booth-status" role="status">Sticker limit reached ({MAX_STICKERS}).</p>}
    </div>
    <BoothControls looks={looks} active={active} scene={scene} tab={tab} sticker={sticker} selected={selected} onTab={setTab} onScene={onScene} onSticker={setSticker} onSelect={setSelected} onSound={onSound} />
  </div>
}
