import { useRef, useState } from 'react'
import type { Dispatch, PointerEvent } from 'react'
import { CHARACTERS } from '../game/model'
import type { Look, SalonAction } from '../game/model'
import type { Point } from '../game/hair'
import { BRUSH_SIZES, brushNail, PAWS, pawNails, PLATE, POLISHES } from '../game/nails'
import type { Nails, Paw, Polish } from '../game/nails'
import { NailPlate, PawPad, PolishBrush } from './NailArt'
import { Icon } from './Icon'

export function PolishPalette({ color, onColor }: { color: Polish | null; onColor: (color: Polish | null) => void }) {
  return <div className="color-panel">
    <h3>Nail polish</h3>
    <p>Pick a bottle to draw dots, stripes, or a design of your own.</p>
    <div className="polish-grid" role="group" aria-label="Polish colors">
      {(Object.keys(POLISHES) as Polish[]).map(name => <button key={name} className={`tool-button polish-color ${color === name ? 'selected' : ''}`} aria-pressed={color === name} onClick={() => onColor(name)}>
        <svg width="26" height="31" viewBox="0 0 26 34" aria-hidden="true"><rect x="9" y="1" width="8" height="12" rx="2" fill="#6d615e" /><rect x="3" y="12" width="20" height="20" rx="6" fill={POLISHES[name]} stroke="#897970" strokeWidth="1.3" /><path d="M7 23v-5l2-2" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" /></svg>
        <span>{name}</span>
      </button>)}
    </div>
    <button className={`tool-button polish-remover ${color === null ? 'selected' : ''}`} aria-pressed={color === null} onClick={() => onColor(null)}>Polish remover</button>
  </div>
}

interface Props {
  look: Look
  color: Polish | null
  canUndo: boolean
  dispatch: Dispatch<SalonAction>
  onPaint: () => void
}

function onPlate(point: Point, x: number, y: number) {
  return ((point.x - x) / PLATE.rx) ** 2 + ((point.y - y - PLATE.cy) / PLATE.ry) ** 2 <= 1
}

export function NailStudio({ look, color, canUndo, dispatch, onPaint }: Props) {
  const [paw, setPaw] = useState<Paw>('Left fingers')
  const [brush, setBrush] = useState<Point | null>(null)
  const [size, setSize] = useState<keyof typeof BRUSH_SIZES>('Round')
  const [detail, setDetail] = useState(-1)
  const gesture = useRef<{ id: number; last: Point; nails: Nails; changed: boolean } | null>(null)
  const friend = CHARACTERS.find(item => item.id === look.character)!
  const nails = pawNails(paw)
  const zoom = nails[detail]
  const visible = zoom ? [zoom] : nails
  const radius = BRUSH_SIZES[size]
  function samples(event: PointerEvent<SVGSVGElement>): Point[] {
    const matrix = event.currentTarget.getScreenCTM()
    if (!matrix) return []
    const inverse = matrix.inverse()
    const points = event.nativeEvent.getCoalescedEvents?.() ?? []
    return [...points, event].map(p => new DOMPoint(p.clientX, p.clientY).matrixTransform(inverse))
  }
  function sweep(points: Point[]) {
    if (!points.length) return
    setBrush(points[points.length - 1])
    const stroke = gesture.current
    if (!stroke) return
    const next = [...stroke.nails]
    let changed = false
    for (const point of points) {
      for (const { index, x, y } of visible) {
        const finish = brushNail(next[index], { x: stroke.last.x - x, y: stroke.last.y - y }, { x: point.x - x, y: point.y - y }, radius, color)
        if (finish !== next[index]) { next[index] = finish; changed = true }
      }
      stroke.last = point
    }
    if (!changed) return
    dispatch({ type: 'polish', nails: next, checkpoint: !stroke.changed })
    if (!stroke.changed) onPaint()
    stroke.nails = next
    stroke.changed = true
  }
  function dab(index: number, x: number, y: number) {
    const target = brush && onPlate(brush, x, y) ? brush : { x, y }
    setBrush(target)
    const local = { x: target.x - x, y: target.y - y }
    const finish = brushNail(look.nails[index], local, local, radius, color)
    if (finish === look.nails[index]) return
    dispatch({ type: 'polish', nails: look.nails.map((old, i) => i === index ? finish : old), checkpoint: true })
    onPaint()
  }
  function finish() { gesture.current = null; setBrush(null) }
  return <section className="studio-panel nail-studio" aria-label="Nail painting studio">
    <header><span className="eyebrow">THE POLISH BAR</span><h2>{friend.name}'s nail studio</h2></header>
    <div className="studio-actions"><button className="round-button" aria-label="Undo last change" disabled={!canUndo} onClick={() => { finish(); dispatch({ type: 'undo' }) }}><Icon name="undo" /></button></div>
    <div className="paw-picker" role="group" aria-label="Choose a paw">{PAWS.map(item => <button key={item} aria-pressed={paw === item} onClick={() => { finish(); setDetail(-1); setPaw(item) }}>{item}</button>)}</div>
    <div className="nail-brush-controls">
      <label>Brush <select value={size} onChange={event => { if (Object.hasOwn(BRUSH_SIZES, event.target.value)) setSize(event.target.value as keyof typeof BRUSH_SIZES) }}>
        {Object.keys(BRUSH_SIZES).map(name => <option key={name}>{name}</option>)}
      </select></label>
      <label>View <select value={detail} onChange={event => { finish(); setDetail(Number(event.target.value)) }}>
        <option value={-1}>Whole paw</option>{nails.map(({ index }, n) => <option key={index} value={n}>Zoom: nail {n + 1}</option>)}
      </select></label>
    </div>
    <svg className="nail-canvas" viewBox={zoom ? `${zoom.x - 39} ${zoom.y - 27} 78 56.16` : '-150 -60 300 216'} aria-label={`${friend.name}: ${paw}`} role="group"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0 || gesture.current) return
        const points = samples(event)
        if (!points.length) return
        event.currentTarget.setPointerCapture(event.pointerId)
        gesture.current = { id: event.pointerId, last: points[0], nails: look.nails, changed: false }
        sweep(points)
      }}
      onPointerMove={event => {
        if (!event.isPrimary || (gesture.current && gesture.current.id !== event.pointerId)) return
        sweep(samples(event))
      }}
      onPointerUp={event => {
        if (gesture.current?.id !== event.pointerId) return
        sweep(samples(event))
        gesture.current = null
        if (event.pointerType !== 'mouse') setBrush(null)
      }}
      onPointerCancel={event => { if (gesture.current?.id === event.pointerId) finish() }}
      onLostPointerCapture={event => { if (gesture.current?.id === event.pointerId) finish() }}
      onPointerLeave={() => { if (!gesture.current) setBrush(null) }}>
      <rect x="-146" y="-55" width="292" height="204" rx="36" fill="#f3e5e3" stroke="#d9bfb7" strokeWidth="1.5" />
      <rect x="-140" y="-49" width="280" height="192" rx="31" fill="none" stroke="#fff9ed" strokeWidth="2" strokeDasharray="3 4" />
      <PawPad paw={paw} fur={friend.fur} light={friend.light} />
      {visible.map(({ index, x, y }) => <g key={index} transform={`translate(${x} ${y})`} className="nail-target" role="button" tabIndex={0}
        aria-label={`${paw}, nail ${index - nails[0].index + 1}: ${typeof look.nails[index] === 'object' && look.nails[index] ? 'painted design' : look.nails[index] ?? 'bare'}`}
        aria-description="Use the arrow keys to position the brush. Press Enter or Space to dab."
        onFocus={() => setBrush({ x, y })} onBlur={() => setBrush(null)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); dab(index, x, y); return }
          const directions: Record<string, Point> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } }
          const direction = directions[event.key]
          if (!direction) return
          event.preventDefault()
          const start = brush && onPlate(brush, x, y) ? brush : { x, y }
          const next = { x: start.x + direction.x * 2, y: start.y + direction.y * 2 }
          if (onPlate(next, x, y)) setBrush(next)
        }}
        onClick={event => { if (!event.detail) dab(index, x, y) }}>
        <circle r="25" fill="transparent" /><NailPlate color={look.nails[index]} />
      </g>)}
      {brush && <g transform={`translate(${brush.x} ${brush.y})`} pointerEvents="none" aria-hidden="true">
        <circle r={radius} fill="none" stroke="#fff9ee" strokeWidth="1.2" /><circle r={radius} fill="none" stroke="#5d514f" strokeWidth=".5" />
        <g transform={`scale(${zoom ? 0.32 : 0.72})`}><PolishBrush color={color} /></g>
      </g>}
    </svg>
    <p className="brush-label"><span style={{ background: color ? POLISHES[color] : '#fff3dd' }} />{color ? `${color} polish brush` : 'Polish remover'}</p>
    <p className="nail-hint">Tap for a dot. Drag for a line. Switch colors to layer your design.</p>
  </section>
}
