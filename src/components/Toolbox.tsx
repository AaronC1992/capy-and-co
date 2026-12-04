import { useRef } from 'react'
import type { Dispatch, KeyboardEvent } from 'react'
import { COLORS, COLOR_NAMES, GLITTER, RAINBOW } from '../game/model'
import type { ClipKind, Look, SalonAction, Tool } from '../game/model'
import { DressUpPanel } from './DressUpPanel'
import { Icon } from './Icon'
import { PolishPalette } from './NailStudio'
import type { Polish } from '../game/nails'

const TOOLS: { id: Tool; label: string; note: string; tint: string }[] = [
  { id: 'brush', label: 'Brush', note: 'Style it. Keep it.', tint: 'mint' },
  { id: 'comb', label: 'Comb', note: 'Gel-smooth control', tint: 'mint' },
  { id: 'snip', label: 'Snip', note: 'A fresh little trim', tint: 'pink' },
  { id: 'grow', label: 'Grow', note: 'Long hair, don’t care', tint: 'rose' },
  { id: 'curl', label: 'Curl', note: 'Hold for bouncy curls', tint: 'yellow' },
  { id: 'soap', label: 'Soap', note: 'Fluffy bubble magic', tint: 'pink' },
  { id: 'wash', label: 'Wash', note: 'Spray it clean', tint: 'blue' },
  { id: 'blower', label: 'Blow-dry', note: 'Whoosh! Hair goes flying', tint: 'blue' },
  { id: 'color', label: 'Color spray', note: 'A spot or a streak', tint: 'lavender' },
]
const TABS = ['Style', 'Color', 'Nails', 'Dress up'] as const
export type Tab = typeof TABS[number]

interface Props {
  tab: Tab
  onTab: (tab: Tab) => void
  tool: Tool
  onTool: (tool: Tool) => void
  color: string
  onColor: (color: string) => void
  polish: Polish | null
  onPolish: (color: Polish | null) => void
  look: Look
  name: string
  clip: ClipKind
  onClip: (clip: ClipKind) => void
  onWear: () => void
  dispatch: Dispatch<SalonAction>
  onPhoto: () => void
}

export function Toolbox({ tab, onTab, tool, onTool, color, onColor, polish, onPolish, look, name, clip, onClip, onWear, dispatch, onPhoto }: Props) {
  const tabsRef = useRef<HTMLDivElement>(null)
  function chooseTab(next: Tab) {
    onTab(next)
    if (next === 'Color') onTool('color')
  }
  function tabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (index + TABS.length - 1) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    else return
    event.preventDefault()
    chooseTab(TABS[next])
    tabsRef.current?.querySelectorAll('button')[next].focus()
  }
  return <aside className="toolbox" aria-label="Styling tools">
    <div className="tool-tabs" role="tablist" aria-label="Tool categories" ref={tabsRef}>
      {TABS.map((item, index) => <button key={item} role="tab" id={`tab-${index}`} aria-controls={`panel-${index}`} aria-selected={tab === item} tabIndex={tab === item ? 0 : -1} onKeyDown={(event) => tabKey(event, index)} onClick={() => chooseTab(item)}>{item}</button>)}
    </div>
    <div className="tool-content" role="tabpanel" id={`panel-${TABS.indexOf(tab)}`} aria-labelledby={`tab-${TABS.indexOf(tab)}`}>
      {tab === 'Style' && <div className="tool-grid styling-tool-grid">{TOOLS.map((item) =>
        <button key={item.id} className={`tool-button ${item.tint} ${tool === item.id ? 'selected' : ''}`} aria-label={item.label} aria-pressed={tool === item.id} onClick={() => { onTool(item.id); if (item.id === 'color') onTab('Color') }}>
          <span className="tool-illustration"><Icon name={item.id} size={38} /></span><span className="tool-label">{item.label}</span><span className="tool-note">{item.note}</span>
          {tool === item.id && <span className="selected-dot"><Icon name="check" size={11} /></span>}
        </button>,
      )}</div>}
      {tab === 'Color' && <div className="color-panel">
        <h3>Color sprays</h3>
        <p>Pick a can. Tap a tip, or drag across the hair for a streak.</p>
        <div className="color-grid" role="group" aria-label="Color sprays">{[...COLORS, RAINBOW, GLITTER].map((paint, i) => {
          const label = COLOR_NAMES[i] ?? (paint === RAINBOW ? 'Rainbow' : 'Glitter')
          return <button key={paint} aria-label={`${label} spray`} aria-pressed={color === paint} className={`tool-button color-button ${color === paint ? 'selected' : ''}`} onClick={() => { onColor(paint); onTool('color') }}>
            <Icon name="color" paint={paint} size={40} /><span className="tool-label">{label}</span>
            {color === paint && <span className="selected-dot"><Icon name="check" size={11} /></span>}
          </button>
        })}</div>
        <div className="little-note"><Icon name="sparkles" size={17} /> Glitter adds shimmer without covering your colors.</div>
      </div>}
      {tab === 'Nails' && <PolishPalette color={polish} onColor={onPolish} />}
      {tab === 'Dress up' && <DressUpPanel look={look} name={name} clip={clip} onClip={onClip} onWear={onWear} dispatch={dispatch} />}
    </div>
    <div className="picture-section"><button className="primary-button photo-button" onClick={onPhoto}><Icon name="camera" size={21} /> Picture perfect! <Icon name="arrow" size={19} /></button></div>
  </aside>
}
