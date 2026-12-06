import { SPRAY_RADIUS } from '../game/hairSprayer'
import type { SprayJet } from '../game/hairSprayer'
import { Icon } from './Icon'
import type { GraphicsQuality } from '../game/performance'
import { COLOR_SPRAY_RADIUS, RAINBOW_COLORS } from '../game/dye'
import { GLITTER, RAINBOW } from '../game/model'

const ICON_SIZE = 54
const ICON_SCALE = ICON_SIZE / 24
// The spray bottle icon's nozzle mouth is at (21.2, 9.5) in its 24-unit art.
const MOUTH = { x: 21.2, y: 9.5 }
const LANES = [-0.8, -0.4, 0, 0.4, 0.8]
// The painted patch is a little smaller than the area that gets wet, so hair at its edge still soaks.
const SPLASHES = [
  { x: -0.55, y: -0.4 }, { x: 0.5, y: -0.55 }, { x: 0.7, y: 0.15 }, { x: -0.65, y: 0.3 }, { x: 0.05, y: 0.65 }, { x: -0.1, y: -0.75 },
]

const round = (value: number) => Math.round(value * 10) / 10

// The water mist from the sprayer, drawn from the bottle's nozzle to the patch of hair it soaks. Local +x points at the fingertip.
export function SprayStream({ jet, id, graphics = 'high' }: { jet: SprayJet; id: string; graphics?: GraphicsQuality }) {
  const dx = jet.target.x - jet.nozzle.x
  const dy = jet.target.y - jet.nozzle.y
  const distance = Math.max(24, Math.hypot(dx, dy))
  const angle = Math.atan2(dy, dx) * 180 / Math.PI
  // Spraying leftward turns the bottle over, so mirror it to keep the body below the nozzle.
  const flip = dx < 0
  const patch = jet.paint ? COLOR_SPRAY_RADIUS : SPRAY_RADIUS * 0.82
  const tint = jet.paint === GLITTER ? '#f6d990' : jet.paint === RAINBOW ? '#b39ddb' : jet.paint
  const mouth = jet.paint ? { x: 15.5, y: 4 } : MOUTH
  const cone = `M0 -3L${round(distance)} ${round(-patch)}Q${round(distance + patch * 0.45)} 0 ${round(distance)} ${round(patch)}L0 3Z`
  return <g data-testid="spray" pointerEvents="none" aria-hidden="true" transform={`translate(${round(jet.nozzle.x)} ${round(jet.nozzle.y)}) rotate(${round(angle)})`}>
    <defs>
      <linearGradient id={`${id}-mist`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={round(distance)} y2="0">
        <stop stopColor={tint ?? '#c9edf9'} stopOpacity=".2" />
        <stop offset="1" stopColor={tint ?? '#bfe6f4'} stopOpacity=".62" />
      </linearGradient>
      <radialGradient id={`${id}-patch`}>
        <stop stopColor={tint ?? '#e2f6fd'} stopOpacity=".62" />
        <stop offset=".7" stopColor={tint ?? '#bfe6f4'} stopOpacity=".4" />
        <stop offset="1" stopColor={tint ?? '#bfe6f4'} stopOpacity="0" />
      </radialGradient>
    </defs>
    <path d={cone} fill={`url(#${id}-mist)`} />
    <ellipse cx={round(distance)} cy="0" rx={round(patch * 0.95)} ry={round(patch)} fill={`url(#${id}-patch)`} />
    <g fill="none" stroke={tint ?? '#fff'} strokeWidth={jet.paint ? 2 : 4.2} strokeLinecap="round">
      {LANES.filter((_, lane) => graphics === 'high' || (graphics === 'medium' ? lane % 2 === 0 : lane === 2)).map((lane, index) => <path key={lane} className="spray-drops" stroke={jet.paint === RAINBOW ? RAINBOW_COLORS[index] : undefined} style={{ animationDelay: `${-index * 0.07}s` }} d={`M6 ${round(lane * 2.5)}L${round(distance)} ${round(lane * patch * 0.8)}`} />)}
    </g>
    {SPLASHES.slice(0, graphics === 'low' ? 0 : graphics === 'medium' ? 3 : 6).map((splash, index) => <g key={index} transform={`translate(${round(distance + splash.x * patch)} ${round(splash.y * patch)})`}>
      <circle className="spray-pop" style={{ animationDelay: `${-index * 0.13}s` }} r={jet.paint ? 1.3 : 2.6 + (index % 3) * 0.7} fill={tint ?? '#f6fdff'} stroke={jet.paint ? '#fff9ed' : '#8fcde0'} strokeWidth=".8" />
    </g>)}
    <g transform={flip ? 'scale(1 -1)' : undefined}>
      <g transform={`translate(${round(-mouth.x * ICON_SCALE)} ${round(-mouth.y * ICON_SCALE)})`}><Icon name={jet.paint ? 'color' : 'wash'} paint={jet.paint} size={ICON_SIZE} /></g>
    </g>
  </g>
}
