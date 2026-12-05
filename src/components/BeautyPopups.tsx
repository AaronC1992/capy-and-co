import type { Dispatch } from 'react'
import { BLUSHES, CHARACTERS, EYESHADOWS, LASHES, LIPSTICKS } from '../game/model'
import type { Blush, Look, MakeupSlot, SalonAction } from '../game/model'
import type { MakeupJob } from '../game/makeupApply'
import type { Polish } from '../game/nails'
import { BLUSH_LABELS, EYESHADOW_LABELS, LASH_LABELS, LIPSTICK_LABELS, MakeupIcon, MakeupToolIcon } from './Makeup'
import { Capybara } from './Capybara'
import { Icon } from './Icon'
import { NailStudio, PolishPalette } from './NailStudio'

const MAKEUP_SECTIONS: { slot: MakeupSlot; title: string; items: readonly string[]; labels: Record<string, string> }[] = [
  { slot: 'lashes', title: 'Fake eyelashes', items: LASHES, labels: LASH_LABELS },
  { slot: 'eyeshadow', title: 'Eyeshadow', items: EYESHADOWS, labels: EYESHADOW_LABELS },
  { slot: 'lipstick', title: 'Lipstick', items: LIPSTICKS, labels: LIPSTICK_LABELS },
]

// The makeup case: choosing something takes that tool out of the cabinet to carry to a friend's face. Blush has its own brush.
export function MakeupPicker({ job, onPick }: { job: MakeupJob | null; onPick: (job: MakeupJob) => void }) {
  return <div className="accessory-panel makeup-picker">
    {MAKEUP_SECTIONS.map(({ slot, title, items, labels }) => <section key={slot} aria-label={title}>
      <h3 className="accessory-heading">{title}</h3>
      <div className="wear-grid">{items.filter(item => item !== 'none').map(item => {
        const picked = job?.kind === 'apply' && job.slot === slot && job.item === item
        return <button key={item} type="button" className={`tool-button ${picked ? 'selected' : ''}`} aria-pressed={picked}
          onClick={() => onPick({ kind: 'apply', slot, item })}>
          <MakeupIcon slot={slot} item={item} /><span className="tool-label">{labels[item]}</span>
        </button>
      })}</div>
    </section>)}
    <section aria-label="Makeup remover">
      <h3 className="accessory-heading">Makeup remover</h3>
      <button type="button" className={`tool-button makeup-remover ${job?.kind === 'remove' ? 'selected' : ''}`} aria-pressed={job?.kind === 'remove'}
        onClick={() => onPick({ kind: 'remove' })}>
        <MakeupToolIcon job={{ kind: 'remove' }} /><span className="tool-label">Remover pad</span>
      </button>
    </section>
  </div>
}

// The close-up painter for the friend a bottle was brought to, with the polishes beside it so the color can change between nails.
export function NailModal({ look, color, canUndo, dispatch, onColor, onPaint }: {
  look: Look; color: Polish | null; canUndo: boolean; dispatch: Dispatch<SalonAction>
  onColor: (color: Polish | null) => void; onPaint: () => void
}) {
  return <div className="nail-modal">
    <NailStudio key={look.character} look={look} color={color} canUndo={canUndo} dispatch={dispatch} onPaint={onPaint} />
    <PolishPalette color={color} onColor={onColor} />
  </div>
}

// The close-up of the friend a blush brush was brought to, with the blushes beside it. Choosing one puts it straight on their cheeks.
export function BlushModal({ look, canUndo, dispatch, onBlush }: {
  look: Look; canUndo: boolean; dispatch: Dispatch<SalonAction>; onBlush: (blush: Blush) => void
}) {
  const friend = CHARACTERS.find(item => item.id === look.character)!
  return <div className="nail-modal blush-modal">
    <section className="studio-panel nail-studio blush-studio" aria-label="Blush studio">
      <header><span className="eyebrow">THE BLUSH BAR</span><h2>{friend.name}'s blush studio</h2></header>
      <div className="studio-actions"><button className="round-button" aria-label="Undo last change" disabled={!canUndo} onClick={() => dispatch({ type: 'undo' })}><Icon name="undo" /></button></div>
      <Capybara look={look} viewBox="90 110 320 300" graphics="low" aria-label={`${friend.name} wearing ${BLUSH_LABELS[look.blush].toLowerCase()}`} role="img" />
    </section>
    <div className="color-panel">
      <h3>Blush</h3>
      <div className="wear-grid blush-grid" role="group" aria-label="Blushes">
        {BLUSHES.filter(item => item !== 'none').map(item => <button key={item} type="button" className={`tool-button ${look.blush === item ? 'selected' : ''}`}
          aria-pressed={look.blush === item} onClick={() => { dispatch({ type: 'wear', slot: 'blush', item }); onBlush(item) }}>
          <MakeupIcon slot="blush" item={item} /><span className="tool-label">{BLUSH_LABELS[item]}</span>
        </button>)}
      </div>
      <button type="button" className={`tool-button polish-remover ${look.blush === 'none' ? 'selected' : ''}`} aria-pressed={look.blush === 'none'}
        onClick={() => { dispatch({ type: 'wear', slot: 'blush', item: 'none' }); onBlush('none') }}>No blush</button>
    </div>
  </div>
}
