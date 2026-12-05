import { useLayoutEffect, useRef } from 'react'
import { MakeupStroke } from '../game/makeupApply'
import type { MakeupAim, MakeupChange, MakeupJob } from '../game/makeupApply'
import { CHARACTERS, STAGE } from '../game/model'
import type { CharacterId, Looks, Spot } from '../game/model'
import { makeupTip, MakeupToolShapes } from './Makeup'

export type ApplyMakeup = (recipient: CharacterId, change: MakeupChange) => void

const REACH = 60
const RING = { r: 7.5, circumference: 1 }

// The makeup tool in the player's hand. It works on a friend's face only while its tip is held there, and a ring around the tip fills as it does.
export function CarriedMakeup({ job, room, client, looks, fps, onApply }: {
  job: MakeupJob; room: HTMLElement; client: Spot; looks: Looks; fps: number; onApply: ApplyMakeup
}) {
  const svg = useRef<SVGSVGElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const latest = useRef({ client, looks, onApply, fps })
  useLayoutEffect(() => { latest.current = { client, looks, onApply, fps } })
  const [tipX, tipY] = makeupTip(job)
  useLayoutEffect(() => {
    const sessions = new Map<CharacterId, MakeupStroke>()
    let frame: number, last = -Infinity
    // Frames update the element directly so the tool never has to re-render while it works.
    const show = (progress: number) => {
      svg.current?.toggleAttribute('data-applying', progress > 0)
      ring.current?.setAttribute('stroke-dashoffset', String(RING.circumference * (1 - progress)))
    }
    function tick(now: number) {
      frame = requestAnimationFrame(tick)
      const { client, looks, onApply, fps } = latest.current
      if (now - last < 1000 / fps - 1) return
      last = now
      const matrix = svg.current?.getScreenCTM(), bounds = room.getBoundingClientRect()
      if (!matrix || document.hidden || client.x < bounds.left || client.x > bounds.right || client.y < bounds.top || client.y > bounds.bottom) {
        sessions.clear()
        show(0)
        return
      }
      const probe = new DOMPoint(tipX, tipY).matrixTransform(matrix)
      let best: { id: CharacterId; stroke: MakeupStroke; aim: MakeupAim } | null = null
      const idle: MakeupStroke[] = []
      for (const { id } of CHARACTERS) {
        const canvas = room.querySelector<SVGSVGElement>(`[data-resident="${id}"] .resident-swing > svg`)
        const picture = canvas?.getScreenCTM()
        if (!picture) { sessions.delete(id); continue }
        const at = probe.matrixTransform(picture.inverse())
        if (at.x < -REACH || at.x > STAGE.width + REACH || at.y < -REACH || at.y > STAGE.height + REACH) { sessions.delete(id); continue }
        let stroke = sessions.get(id)
        if (!stroke) {
          stroke = new MakeupStroke(job, now)
          sessions.set(id, stroke)
        }
        const aim = stroke.aim(at, looks[id])
        if (aim && (!best || aim.distance < best.aim.distance)) {
          if (best) idle.push(best.stroke)
          best = { id, stroke, aim }
        } else idle.push(stroke)
      }
      // Only the friend the tip is closest to is worked on; anyone else's clock stops.
      for (const stroke of idle) stroke.hold(null, now)
      if (!best) { show(0); return }
      const { progress, change } = best.stroke.hold(best.aim, now)
      show(progress)
      if (change) onApply(best.id, change)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [room, job, tipX, tipY])

  return <svg ref={svg} viewBox="0 0 24 24" aria-hidden="true" overflow="visible">
    <MakeupToolShapes job={job} />
    <g transform={`translate(${tipX} ${tipY}) rotate(-90)`} fill="none" strokeWidth="2" strokeLinecap="round">
      <circle className="makeup-ring-track" r={RING.r} stroke="#fff" opacity=".7" />
      <circle ref={ring} className="makeup-ring" r={RING.r} stroke="#7aa56c" pathLength={RING.circumference}
        strokeDasharray={RING.circumference} strokeDashoffset={RING.circumference} />
    </g>
  </svg>
}
