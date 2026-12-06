import { memo, useId } from 'react'
import { PAWS, pawNails, PLATE, polishPaths, POLISHES } from '../game/nails'
import type { NailFinish, Nails, Paw, Polish } from '../game/nails'

export const NailPlate = memo(function NailPlate({ color }: { color: NailFinish }) {
  const id = useId()
  const shape = <ellipse cy={PLATE.cy} rx={PLATE.rx} ry={PLATE.ry} />
  return <>
    <g fill={typeof color === 'string' ? POLISHES[color] : '#ddba9b'}>{shape}</g>
    {color && typeof color === 'object' && <>
      <defs><clipPath id={id}>{shape}</clipPath></defs>
      <g clipPath={`url(#${id})`} shapeRendering="crispEdges">{polishPaths(color.pixels).map(({ color: shade, path }) => <path key={shade} d={path} fill={POLISHES[shade]} />)}</g>
    </>}
    <g fill="none" stroke="#9a765e" strokeWidth="1.6">{shape}</g>
    <path d="M-10-1q0-9 7-11" fill="none" stroke="#fff9ee" strokeOpacity={color ? '.88' : '.46'} strokeWidth="3.3" strokeLinecap="round" />
  </>
})

export function PawPad({ paw, fur, light }: { paw: Paw; fur: string; light: string }) {
  const nails = pawNails(paw)
  const edge = nails.at(-1)!.x + 25
  const digits = nails.map(({ x, y }) => `Q${x - 26} ${y - 31} ${x} ${y - 31}Q${x + 22} ${y - 31} ${x + 25} ${y + 3}`).join(' ')
  return <g>
    <path d={`M${-edge} ${nails[0].y + 3}${digits}Q${edge + 6} 108 62 124Q0 146 -62 124Q${-edge - 6} 108 ${-edge} ${nails[0].y + 3}Z`}
      fill={fur} stroke="#8c6954" strokeWidth="3.5" strokeLinejoin="round" />
    <path d={`M${-edge + 14} 65q3 35 25 43`} fill="none" stroke={light} strokeWidth="5" strokeLinecap="round" opacity=".8" />
  </g>
}

// `only` and `skip` pick one paw out of the set: a friend's hand that carries a plush is drawn with the plush instead of here.
export const StyledPaws = memo(function StyledPaws({ nails, fur, light, feet, only, skip }: { nails: Nails; fur: string; light: string; feet?: boolean; only?: Paw; skip?: Paw }) {
  return <g pointerEvents="none">{PAWS.filter(paw => paw.endsWith(feet ? 'toes' : 'fingers') && (!only || paw === only) && paw !== skip).map(paw => {
    const left = paw.startsWith('Left')
    const painted = <>
      {!feet && <PawPad paw={paw} fur={fur} light={light} />}
      {pawNails(paw).map(({ index, x, y }) => <g key={index} data-nail={index} transform={`translate(${x} ${y})`}><NailPlate color={nails[index]} /></g>)}
    </>
    if (!feet) return <g key={paw} transform={`translate(${left ? 156 : 344} 432) scale(.185 -.19)`}>{painted}</g>
    // Toenails move with the foot they're painted on (see `Paws`); the wrapper keeps the art's own transform intact.
    return <g key={paw} className={`foot foot-${left ? 'left' : 'right'}`}><g transform={`translate(${left ? 182 : 318} 463) scale(.22 -.17)`}>{painted}</g></g>
  })}</g>
})

export function PolishBrush({ color }: { color: Polish | null }) {
  return <g strokeLinejoin="round" strokeWidth="1.5" transform="rotate(32)">
    <rect x="-7" y="-62" width="14" height="28" rx="4" fill="#6d615e" stroke="#504847" />
    <path d="M-3-34h6v22h-6Z" fill="#e1cfb1" stroke="#8b7967" />
    <path d="M-3-13h6l3 13q-6 4-12 0Z" fill={color ? POLISHES[color] : '#fff3dd'} stroke="#795d59" />
    <path d="M-3-56v13" stroke="#bfb4a6" strokeLinecap="round" />
  </g>
}
