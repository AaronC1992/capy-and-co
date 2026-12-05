import type { CSSProperties } from 'react'
import { useId } from 'react'
import { GLITTER, RAINBOW } from '../game/model'
import { RAINBOW_COLORS } from '../game/dye'

export type IconName = 'sparkles' | 'heart' | 'camera' | 'gallery' | 'undo' | 'reset' | 'sound' | 'muted' | 'close' | 'download' | 'trash' | 'arrow' | 'check' | 'brush' | 'comb' | 'snip' | 'grow' | 'curl' | 'soap' | 'wash' | 'blower' | 'color' | 'help' | 'settings' | 'friends'

function CapyHead({ fur, muzzle }: { fur: string; muzzle: string }) {
  return <g stroke="#614d3e" strokeWidth="1.1">
    <circle cx="3" cy="3.8" r="2" fill={fur} /><circle cx="11" cy="3.8" r="2" fill={fur} />
    <rect x="1" y="4" width="12" height="10" rx="4.5" fill={fur} />
    <ellipse cx="7" cy="11.4" rx="4.6" ry="2.4" fill={muzzle} stroke="none" />
    <path d="M4.2 8h.1m5.4 0h.1M6 10.7h.1m1.8 0h.1" strokeWidth="1.4" />
  </g>
}

const paths: Record<IconName, React.ReactNode> = {
  friends: <><g transform="translate(10 0) scale(.9)"><CapyHead fur="#cb9b58" muzzle="#edc789" /></g>
    <g transform="translate(0 5) scale(1.16)"><CapyHead fur="#bd8d67" muzzle="#dfb38b" /></g>
    <circle cx="19" cy="18.5" r="4.4" fill="#53694f" stroke="#f5f8ec" strokeWidth="1" /><path d="m17 18.5 1.3 1.4 2.7-3" stroke="#fff" strokeWidth="1.3" /></>,
  settings: <><path d="M4 6h16M4 12h16M4 18h16" /><circle cx="9" cy="6" r="2" fill="#f9f7f2" /><circle cx="16" cy="12" r="2" fill="#f9f7f2" /><circle cx="8" cy="18" r="2" fill="#f9f7f2" /></>,
  sparkles: <><path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4Z" /><path d="m20 2 .7 2.3L23 5l-2.3.7L20 8l-.7-2.3L17 5l2.3-.7Z" /></>,
  heart: <path d="M20.5 5.8c-2.6-2.6-6.4-1-8.5 1.5-2.1-2.5-5.9-4.1-8.5-1.5C-1 10.3 5 16 12 21c7-5 13-10.7 8.5-15.2Z" />,
  camera: <><path d="M3 7h4l2-3h6l2 3h4v13H3Z" /><circle cx="12" cy="13" r="4" /><path d="M18 10h.1" /></>,
  gallery: <><rect x="4" y="3" width="17" height="17" rx="3" /><path d="m4 16 5-5 4 4 3-3 5 5M1 8v14h15" /><circle cx="16" cy="8" r="1" /></>,
  undo: <><path d="m9 4-6 6 6 5M3 10h10a7 7 0 0 1 0 14" transform="translate(0 -2)" /></>,
  reset: <><path d="M20 10a8 8 0 1 0-1.5 7M20 3v7h-7" /></>,
  sound: <><path d="M3 9h4l5-5v16l-5-5H3ZM16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14" /></>,
  muted: <><path d="M3 9h4l5-5v16l-5-5H3ZM17 9l5 6m0-6-5 6" /></>,
  close: <path d="m6 6 12 12M6 18 18 6" />,
  download: <><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></>,
  trash: <><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" /></>,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  check: <path d="m5 12 4 4L20 5" />,
  brush: <HairBrush />,
  comb: <WideComb />,
  snip: <Scissors />,
  grow: <g strokeWidth="1">
    <path d="M9 5h6v3.5c0 2.8 5.8 5.3 5.8 10.1 0 2.8-1.6 4.1-4.3 4.1h-9c-2.7 0-4.3-1.3-4.3-4.1C3.2 13.8 9 11.3 9 8.5Z" fill="#f3dbe0" />
    <path d="M6.5 14.5q2.4-1.2 5.4 0t5.6.1c3.4 4.8 2.8 7.1-1 7.1h-9c-3.8 0-4.3-2.8-1-7.2Z" fill="#db97b0" stroke="none" />
    <rect x="8" y="1.8" width="8" height="4.3" rx="1.2" fill="#be9a73" /><path d="M9 7.6h6" stroke="#b48d91" />
    <circle cx="12" cy="17" r="3.5" fill="#fff1d2" stroke="none" /><path d="M12 15v4m-2-2h4" stroke="#9e667c" />
  </g>,
  curl: <g strokeWidth="1.1">
    <path d="M18 19.5q1 3 4.6 2.6" fill="none" />
    <g transform="rotate(-37 12 12)">
      <rect x="10.6" y=".8" width="2.8" height="3.8" rx="1.3" fill="#aa807b" />
      <rect x="9.5" y="3" width="5" height="12.5" rx="2.2" fill="#eac27d" />
      <path d="M11 5v6.8" stroke="#ffedba" /><path d="M14.4 5.5v7l1.5 1.4" fill="none" />
      <rect x="9" y="13.8" width="6" height="9.2" rx="2" fill="#bd8794" /><circle cx="12" cy="16.4" r="1" fill="#f9dda4" stroke="none" />
    </g>
  </g>,
  soap: <><rect x="2" y="10" width="19" height="11" rx="5" fill="#efb7c3" /><path d="M7 14h9m-8 3h6" stroke="#b57c94" /><circle cx="7" cy="6" r="3" fill="#f4fffc" /><circle cx="16" cy="4" r="2" fill="#d8eff0" /><circle cx="20" cy="8" r="2.5" fill="#f4fffc" /></>,
  blower: <><path d="m8 12 1 9h5l-2-10" fill="#b5a0d8" /><path d="M14 5 21 3v11l-7-2" fill="#bad9de" /><rect x="2" y="3" width="14" height="11" rx="5" fill="#9ccbd2" /><circle cx="7" cy="8.5" r="2" fill="#effcfc" /><path d="M11 21v2m12-17h1m-1 5h1" /></>,
  wash: <WaterSprayer />,
  color: <ColorCan />,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 3m0 4h.01" /></>,
}

function WaterSprayer() {
  const id = useId()
  const body = 'M7.2 9h5.1v1.3c0 1.3 1.6 2 2.1 3.6.4 1.3.2 2.3.8 3.8l.8 2.2c.7 2-.4 3.3-2.5 3.3H5.4c-2.1 0-3.2-1.4-2.5-3.5l1.4-4.1c.4-1.4.4-2.4 1.2-3.5.7-1 1.7-1.4 1.7-2.4Z'
  return <g strokeWidth=".75">
    <defs>
      <linearGradient id={`${id}-glass`}><stop stopColor="#92c8cc" /><stop offset=".3" stopColor="#e3f6eb" /><stop offset=".7" stopColor="#c1e3df" /><stop offset="1" stopColor="#83b8bd" /></linearGradient>
      <clipPath id={`${id}-body`}><path d={body} /></clipPath>
    </defs>
    <path d={body} fill={`url(#${id}-glass)`} stroke="none" />
    <g clipPath={`url(#${id}-body)`} stroke="none">
      <path d="M2 15.2q3.5-1.4 7.2-.3t7.1-.1v9H2Z" fill="#74bac6" />
      <path d="M2.5 15.1q3-1.2 6.7-.2t6.2.1" stroke="#dcf5ee" strokeWidth=".6" />
      <path d="M9.5 9.5q2.2 6.5-3.4 12.7" stroke="#588f98" opacity=".65" />
      <path d="M6.4 12.7q-1 1-1.1 3m-.5 1.6-.7 2" stroke="#f4fff5" strokeWidth="1" />
    </g>
    <path d={body} stroke="#567e80" fill="none" />
    <ellipse cx="9.9" cy="17.5" rx="3.5" ry="3.1" fill="#fff0d0" stroke="#c3a77c" strokeWidth=".45" />
    <path d="M9.9 15.3c-.4.8-1.6 1.8-1.6 2.6a1.6 1.6 0 0 0 3.2 0c0-.8-1.2-1.8-1.6-2.6Z" fill="#619da9" stroke="none" />
    <path d="M8.2 5.4h3.2v2.7H8.2Z" fill="#84a59a" stroke="#58776c" />
    <rect x="6.6" y="7.4" width="6.6" height="2.6" rx=".7" fill="#e0bf85" stroke="#9e865e" strokeWidth=".6" />
    <path d="M8 8v1.3m1.8-1.3v1.3m1.8-1.3v1.3" stroke="#b69563" strokeWidth=".55" />
    <path className="sprayer-trigger" d="M16.5 5.4q.1 2.8-1.9 4.4-.7.4-1.2-.3-.3-.4.2-.9 1.2-1.4.9-3Z" fill="#e7a58d" stroke="#a57766" />
    <path d="M4.6 5q.7-2.8 3.7-3l4.8.2 5.5 1v2.5l-5.8-.3-1.9 1H8.2l-.8-1.7-2 .9q-.9.4-.8-.6Z" fill="#92bbac" stroke="#547b71" />
    <path d="M6.4 3.9q.9-1.1 2.5-1l4.1.2" stroke="#d7e9cc" strokeWidth=".65" />
    <rect x="18.1" y="2.8" width="3.5" height="3.1" rx=".6" fill="#dbb57c" stroke="#9d825e" strokeWidth=".65" />
    <path d="M20.9 3.8v1.1" stroke="#4c7776" strokeWidth=".8" />
  </g>
}

// The brush, comb and scissors are held by their handles; hair meets the bristles (12, 6), the teeth (12, 12)
// and the blades (12, 6), the points CarriedHairTool probes with.
function HairBrush() {
  const id = useId()
  return <g strokeWidth=".7">
    <defs>
      <linearGradient id={`${id}-pad`} x2="0" y2="1"><stop stopColor="#bfe0cd" /><stop offset="1" stopColor="#84b59e" /></linearGradient>
      <linearGradient id={`${id}-wood`}><stop stopColor="#c8975f" /><stop offset=".4" stopColor="#e9c48f" /><stop offset="1" stopColor="#b17b49" /></linearGradient>
    </defs>
    <path d="M10.3 13.1h3.4l.55 7.3q.1 2-1.5 2h-1.5q-1.6 0-1.5-2Z" fill={`url(#${id}-wood)`} stroke="#8a5f38" />
    <path d="M11.2 15.2l.3 5" stroke="#f7dcae" strokeWidth=".6" />
    <circle cx="12" cy="20.4" r=".7" fill="#7b5532" stroke="none" />
    {[6.6, 8.4, 10.2, 12, 13.8, 15.6, 17.4].map((x, i) => <path key={x} d={`M${x} 8V${i % 2 ? 3.9 : 3.1}`} stroke="#b98d61" strokeWidth="2.1" fill="none" strokeLinecap="round" />)}
    {[6.6, 8.4, 10.2, 12, 13.8, 15.6, 17.4].map((x, i) => <g key={x} fill="none" strokeLinecap="round">
      <path d={`M${x} 8V${i % 2 ? 3.9 : 3.1}`} stroke="#fbefd0" strokeWidth="1.3" />
      <circle cx={x} cy={i % 2 ? 3.9 : 3.1} r=".5" fill="#e7a48f" stroke="none" />
    </g>)}
    <path d="M5.3 9.5q0-2.3 2.3-2.3h8.8q2.3 0 2.3 2.3v1.8q0 2.3-2.3 2.3H7.6q-2.3 0-2.3-2.3Z" fill={`url(#${id}-pad)`} stroke="#5f917d" />
    <path d="M7.2 9.1h9.6" stroke="#eefaf1" strokeWidth=".7" opacity=".9" />
    <path d="M9.8 13.2h4.4l.1 1.3h-4.6Z" fill="#84b59e" stroke="#5f917d" />
  </g>
}

function WideComb() {
  const id = useId()
  const teeth = Array.from({ length: 6 }, (_, i) => 2.8 + i * 3.3)
  return <g strokeWidth=".7">
    <defs>
      <linearGradient id={`${id}-lilac`}><stop stopColor="#b9a1e0" /><stop offset=".35" stopColor="#dccdf5" /><stop offset="1" stopColor="#a68ccf" /></linearGradient>
    </defs>
    {teeth.map(x => <g key={x}>
      <path d={`M${x} 8v11.4q0 1.7.95 1.7t.95-1.7V8Z`} fill={`url(#${id}-lilac)`} stroke="#7a64a6" />
      <path d={`M${x + .5} 10.5v8.4`} stroke="#f6efff" strokeWidth=".5" />
    </g>)}
    <rect x="2.2" y="2.6" width="19.6" height="6.4" rx="3" fill={`url(#${id}-lilac)`} stroke="#7a64a6" />
    <path d="M5 4.2h14" stroke="#fbf6ff" strokeWidth=".8" opacity=".85" />
    {[7.4, 12, 16.6].map(x => <circle key={x} cx={x} cy="6.7" r=".85" fill="#fff1c9" stroke="#c9a86b" strokeWidth=".4" />)}
  </g>
}

// Each blade is drawn once and mirrored. The static spread is the wrapper's transform; `.snip-blade` only
// carries the CSS snipping animation, which would otherwise replace that transform.
function Scissors() {
  const id = useId()
  const half = <>
    <path d="M12.9 10.8c-.3 2.6-1.6 3.6-3.3 5.1" stroke="#cd8079" strokeWidth="2.4" fill="none" />
    <path d="M12.9 10.8c-.3 2.6-1.6 3.6-3.3 5.1" stroke="#f1a59b" strokeWidth="1.3" fill="none" />
    <path fillRule="evenodd" d="M5.5 18.4a3.3 3.3 0 1 0 6.6 0 3.3 3.3 0 1 0-6.6 0ZM7.2 18.4a1.6 1.6 0 1 1 3.2 0 1.6 1.6 0 1 1-3.2 0Z" fill={`url(#${id}-coral)`} stroke="#a65f5f" />
    <path d="M6.6 17.2q.4-1 1.4-1.3" stroke="#fff0e8" strokeWidth=".6" fill="none" />
    <path d="M11 11.2V3.9q0-1.2.8-2.1 1.3.5 1.8 2.5l.6 6.7q.1 1-.9 1.3l-1.2.1q-1-.1-1.1-1.2Z" fill={`url(#${id}-steel)`} stroke="#6d7f89" />
    <path d="M12.75 4.4l.5 6" stroke="#ffffff" strokeWidth=".5" opacity=".85" />
    <path d="M11.2 4.4V10.4" stroke="#8da0aa" strokeWidth=".5" />
  </>
  return <g strokeWidth=".7" strokeLinecap="round" strokeLinejoin="round">
    <defs>
      <linearGradient id={`${id}-steel`}><stop stopColor="#afbec7" /><stop offset=".5" stopColor="#f2f7f9" /><stop offset="1" stopColor="#c0ccd3" /></linearGradient>
      <linearGradient id={`${id}-coral`} x2="1" y2="1"><stop stopColor="#f7b5ab" /><stop offset="1" stopColor="#dc8780" /></linearGradient>
    </defs>
    <g transform="rotate(-9 12 10)"><g className="snip-blade snip-right"><g transform="translate(24 0) scale(-1 1)">{half}</g></g></g>
    <g transform="rotate(9 12 10)"><g className="snip-blade snip-left">{half}</g></g>
    <circle cx="12" cy="10" r="1.2" fill="#ecc57f" stroke="#9a7a45" strokeWidth=".55" />
    <path d="M11.4 10h1.2" stroke="#9a7a45" strokeWidth=".45" />
  </g>
}

function ColorCan({ paint = '#b5a0d8' }: { paint?: string }) {
  const id = useId()
  const colors = paint === RAINBOW ? RAINBOW_COLORS : paint === GLITTER ? ['#b2d8ea', '#f7d8f3', '#f9d77b'] : null
  return <>
    {colors && <defs><linearGradient id={id} x2="1" y2="1">{colors.map((color, i) => <stop key={color} offset={i / (colors.length - 1)} stopColor={color} />)}</linearGradient></defs>}
    <path d="M9 6V2h6v4" fill="#eceee5" /><path d="M14 4h1.5" />
    <path d="M6 9q0-3 4-3h4q4 0 4 3v11q0 2-2 2H8q-2 0-2-2Z" fill={colors ? `url(#${id})` : paint} />
    <path d="M7 9h10M7 20h10" strokeOpacity=".6" strokeWidth=".8" />
    <path d="m12 11 1.1 2.4 2.4 1.1-2.4 1.1L12 18l-1.1-2.4-2.4-1.1 2.4-1.1Z" fill="#fff9e9" strokeWidth=".6" />
  </>
}

export function Icon({ name, size = 22, style, paint }: { name: IconName; size?: number; style?: CSSProperties; paint?: string }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>{name === 'color' && paint ? <ColorCan paint={paint} /> : paths[name]}</svg>
}
