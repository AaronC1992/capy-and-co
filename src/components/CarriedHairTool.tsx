import { useId, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { HairOffsets } from '../game/hair'
import { ShelfHairStroke, TOOL_REACH } from '../game/shelfHair'
import type { ShelfEdit, ShelfHairTool } from '../game/shelfHair'
import { CHARACTERS, STAGE } from '../game/model'
import type { CharacterId, Looks, Spot } from '../game/model'
import type { GraphicsQuality } from '../game/performance'
import { Icon } from './Icon'
import { AirStream } from './AirStream'
import { SprayStream, CAN_MOUTH, WATER_MOUTH } from './SprayStream'

export function SinkBottle() {
  return <svg viewBox="2 1 21 22.6" aria-hidden="true"><Icon name="wash" size={24} /></svg>
}

export type WorkHair = (recipient: CharacterId, edit: ShelfEdit, checkpoint: boolean) => void
export type ShelfFlutter = { recipient: CharacterId; offsets: HairOffsets } | null
interface Aim { x: number; y: number; scale: number; left: boolean; direction?: Spot }
interface Hit { stroke: ShelfHairStroke; at: DOMPoint; rest: Spot; screen: DOMPoint; distance: number; scale: number }
const CONTACT: Aim = { x: 0, y: 0, scale: 1, left: false }
// Where each mister's nozzle sits in its art, and the width of the art, so the mist can start at the nozzle
// and the art can turn over to face hair on its left.
const NOZZLES = { wash: { mouth: WATER_MOUTH, flip: 25 }, color: { mouth: CAN_MOUTH, flip: 24 } }

// Measure the carried tool and residents on the same frame: edge-panning moves the hair even under a still finger.
export function CarriedHairTool({ tool, flat, room, client, looks, onWork, onFlutter, graphics, fps, paint, children }: {
  tool: ShelfHairTool; flat?: boolean; room: HTMLElement; client: Spot; looks: Looks; onWork: WorkHair
  onFlutter: (value: ShelfFlutter) => void; graphics: GraphicsQuality; fps: number; paint?: string; children: ReactNode
}) {
  const svg = useRef<SVGSVGElement>(null)
  const latest = useRef({ client, looks, onWork, onFlutter, fps })
  useLayoutEffect(() => { latest.current = { client, looks, onWork, onFlutter, fps } })
  const [aim, setAim] = useState<Aim | null>(null)
  const id = useId()
  const nozzle = tool === 'wash' || tool === 'color' ? NOZZLES[tool] : null
  useLayoutEffect(() => {
    const sessions = new Map<CharacterId, ShelfHairStroke>()
    const reach = TOOL_REACH[tool], reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame: number, last = -Infinity, lastEdited: CharacterId | null = null, contact: CharacterId | null = null, lastCut = -Infinity
    // Blades snip while hair is being cut and for a beat after; toggled on the element so frames don't re-render.
    const cutting = (on: boolean) => { if (tool === 'snip') svg.current?.toggleAttribute('data-cutting', on) }
    function touching(next: CharacterId | null) {
      if (next === contact) return
      if (contact && tool !== 'wash') sessions.delete(contact)
      if (contact && (tool === 'blower' || tool === 'brush' || tool === 'comb')) latest.current.onFlutter(null)
      contact = next
    }
    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      const { client, looks, onWork, onFlutter, fps } = latest.current
      if (now - last < 1000 / fps - 1) return
      last = now
      const matrix = svg.current?.getScreenCTM(), bounds = room.getBoundingClientRect()
      const visible = (p: Spot) => p.x >= bounds.left && p.x <= bounds.right && p.y >= bounds.top && p.y <= bounds.bottom
      if (!matrix || document.hidden || !visible(client)) { touching(null); cutting(false); setAim(null); return }
      const tip = nozzle ? new DOMPoint(nozzle.flip / 2, nozzle.mouth.y)
        : new DOMPoint(12, flat || tool === 'curl' || tool === 'snip' || tool === 'brush' ? 6 : 12)
      const probe = tip.matrixTransform(matrix)
      let hit: Hit | null = null
      for (const { id } of CHARACTERS) {
        const canvas = room.querySelector<SVGSVGElement>(`[data-resident="${id}"] .resident-swing > svg`)
        const picture = canvas?.getScreenCTM()
        if (!picture) continue
        const at = probe.matrixTransform(picture.inverse())
        if (at.x < -reach || at.x > STAGE.width + reach || at.y < -reach || at.y > STAGE.height + reach) continue
        let stroke = sessions.get(id)
        if (!stroke) {
          stroke = new ShelfHairStroke(tool, looks[id], at, now, paint)
          sessions.set(id, stroke)
        }
        const target = stroke.nearest(at, looks[id])
        if (!target) continue
        const scale = Math.hypot(picture.a, picture.b), distance = target.distance * scale
        const screen = new DOMPoint(target.point.x, target.point.y).matrixTransform(picture)
        if (visible(screen) && (!hit || distance < hit.distance || (distance === hit.distance && canvas?.classList.contains('studio-capy')))) {
          hit = { stroke, at, rest: target.rest, screen, distance, scale }
        }
      }
      touching(hit?.stroke.base.character ?? null)
      if (!hit) { cutting(false); setAim(null); return }
      const { stroke, at, rest, screen, scale } = hit, recipient = stroke.base.character
      const edit = stroke.work(looks[recipient], at, rest, now, reduced)
      if (edit) {
        onWork(recipient, edit, lastEdited !== recipient)
        lastEdited = recipient
        lastCut = now
      }
      cutting(now - lastCut < 240)
      if (stroke.flutter) onFlutter({ recipient, offsets: stroke.flutter })
      const ratio = scale / Math.hypot(matrix.a, matrix.b)
      if (stroke.dryer) {
        const { nozzle: outlet, direction } = stroke.dryer.jet()
        setAim({ x: tip.x + (outlet.x - at.x) * ratio, y: tip.y + (outlet.y - at.y) * ratio, direction, left: false, scale: ratio })
      } else if (nozzle) {
        const to = screen.matrixTransform(matrix.inverse()), left = to.x < nozzle.flip / 2
        const x = (to.x - (left ? nozzle.flip - nozzle.mouth.x : nozzle.mouth.x)) / ratio, y = (to.y - nozzle.mouth.y) / ratio
        setAim(prev => prev && prev.left === left && prev.x === x && prev.y === y && prev.scale === ratio ? prev : { left, x, y, scale: ratio })
      } else setAim(CONTACT)
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); touching(null) }
  }, [room, tool, flat, paint, nozzle])

  const water = tool === 'wash'
  return <svg ref={svg} className={water && aim ? 'misting-bottle' : undefined} data-working={aim ? tool : undefined}
    data-low-power={fps === 30} viewBox={water ? '2 1 21 22.6' : flat ? '0 0 24 12' : '0 0 24 24'} aria-hidden="true" overflow="visible">
    {nozzle && aim && <g transform={`translate(${aim.left ? nozzle.flip - nozzle.mouth.x : nozzle.mouth.x} ${nozzle.mouth.y}) scale(${aim.scale})`}>
      <SprayStream id={id} graphics={graphics} showBottle={false} jet={{ nozzle: { x: 0, y: 0 }, target: aim, paint: tool === 'color' ? paint : undefined }} />
    </g>}
    {aim?.direction ? <g transform={`translate(${aim.x} ${aim.y}) scale(${aim.scale})`}>
      <AirStream id={id} graphics={graphics} size={24 / aim.scale} jet={{ nozzle: { x: 0, y: 0 }, direction: aim.direction }} />
    </g> : <g transform={aim?.left && nozzle ? `translate(${nozzle.flip} 0) scale(-1 1)` : undefined}>{water ? <Icon name="wash" size={24} /> : children}</g>}
  </svg>
}
