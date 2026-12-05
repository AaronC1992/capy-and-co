import { useId } from 'react'
import type { CaptionStyle, Effect, Filter, Frame, StickerKind } from '../game/photoBooth'
import { across, borderPoints, CLOUD, H, HEART, PAW, PETALS, TWINKLE, W } from './photoArt'

const SCRIPT_FONT = "'Comic Sans MS','Chalkboard SE','Segoe Print',cursive"
const SANS_FONT = "'Trebuchet MS','Segoe UI',Arial,sans-serif"
const HEART_BORDER = [
  ...across(9, 14, W - 14).flatMap((x) => [[x, 14], [x, H - 14]]),
  ...across(11, 14, H - 14).slice(1, -1).flatMap((y) => [[14, y], [W - 14, y]]),
]
const BLOSSOMS = [
  [16, 16, 1.2, '#f3a6bd'], [W - 16, 16, 1.2, '#c7b4ea'], [16, H - 16, 1.2, '#c7b4ea'], [W - 16, H - 16, 1.2, '#f3a6bd'],
  [200, 10, .8, '#fff'], [200, H - 10, .8, '#fff'], [10, 230, .8, '#fff'], [W - 10, 230, .8, '#fff'],
  [108, 10, .55, '#f3a6bd'], [292, 10, .55, '#c7b4ea'], [108, H - 10, .55, '#c7b4ea'], [292, H - 10, .55, '#f3a6bd'],
  [10, 120, .55, '#c7b4ea'], [W - 10, 120, .55, '#f3a6bd'], [10, 340, .55, '#f3a6bd'], [W - 10, 340, .55, '#c7b4ea'],
] as const
const FILM_HOLES = across(11, 20, H - 42)
const STAR_BORDER = borderPoints(14, 7, 9)
const SCALLOPS = borderPoints(11, 12, 14)
const PAW_BORDER = borderPoints(15, 8, 10)
const BURST = `M${Array.from({ length: 16 }, (_, point) => {
  const radius = point % 2 ? 15 : 24
  const angle = Math.PI * point / 8
  return `${(radius * Math.sin(angle)).toFixed(1)} ${(-radius * Math.cos(angle)).toFixed(1)}`
}).join('L')}Z`
// Things sprinkled over the picture: scattered the same way every time, so a saved picture never changes.
const scatter = (count: number, stepX: number, stepY: number) => Array.from({ length: count }, (_, n) => ({ n, x: (n * stepX + 23) % W, y: (n * stepY + 17) % H }))
const SNOW = scatter(30, 137, 97)
const FALLING_PETALS = scatter(14, 151, 109)
const GLITTER = scatter(20, 113, 83)
const BOKEH = [[60, 80, 26, '#fff'], [330, 60, 18, '#ffe3a8'], [120, 160, 12, '#ffd1e0'], [360, 200, 28, '#fff'], [40, 300, 20, '#ffe3a8'], [310, 330, 14, '#ffd1e0'], [90, 400, 24, '#fff'], [350, 420, 18, '#ffe3a8'], [210, 60, 10, '#fff'], [250, 380, 12, '#ffd1e0'], [170, 20, 16, '#ffe3a8'], [20, 180, 10, '#fff']] as const

function Blossom({ color }: { color: string }) {
  return <g stroke="#c98da0" strokeWidth="2">
    {PETALS.map((turn) => <ellipse key={turn} cy="-11" rx="8" ry="11" fill={color} transform={`rotate(${turn})`} />)}
    <circle r="7" fill="#f5cf62" stroke="#c9963f" />
  </g>
}

// How long a line of text can run before it is squeezed to fit.
const squeeze = (text: string, size: number, room: number) => text.length * size * 0.6 > room ? { textLength: room, lengthAdjust: 'spacingAndGlyphs' as const } : {}

// A frame around the picture. The snapshot frame writes the caption in its own label.
export function FrameArt({ kind, caption }: { kind: Frame; caption?: string }) {
  const id = useId().replace(/:/g, '')
  switch (kind) {
    case 'none': return null
    case 'polaroid': {
      const label = caption || 'Say capy!'
      return <g data-frame="polaroid">
        <path fillRule="evenodd" d={`M0 0h${W}v${H}H0ZM18 18v372h364V18Z`} fill="#fffdf8" />
        <rect x="18" y="18" width="364" height="372" fill="none" stroke="#e7e0d2" strokeWidth="2" />
        <text x="200" y="434" textAnchor="middle" fontFamily={SCRIPT_FONT} fontSize="25" fill="#6d6657" {...squeeze(label, 25, 340)}>{label}</text>
      </g>
    }
    case 'hearts': return <g data-frame="hearts">
      <rect x="7" y="7" width={W - 14} height={H - 14} rx="18" fill="none" stroke="#f7c6d3" strokeWidth="14" />
      <g fill="#ee8fab" stroke="#c76683" strokeWidth="5">{HEART_BORDER.map(([x, y]) => <path key={`${x}-${y}`} d={HEART} transform={`translate(${x} ${y + 1}) scale(.5)`} />)}</g>
    </g>
    case 'flowers': return <g data-frame="flowers">
      <rect x="9" y="9" width={W - 18} height={H - 18} rx="20" fill="none" stroke="#a7c98f" strokeWidth="6" />
      {BLOSSOMS.map(([x, y, size, color]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${size})`}>
        {size > 1 && <g fill="#8dbb76">{[30, 150, 270].map((turn) => <ellipse key={turn} cy="-22" rx="6" ry="11" transform={`rotate(${turn})`} />)}</g>}
        <Blossom color={color} />
      </g>)}
    </g>
    case 'gold': return <g data-frame="gold">
      <defs><linearGradient id={`${id}-gold`} x2="1" y2="1"><stop stopColor="#f6e2a0" /><stop offset=".5" stopColor="#d4a648" /><stop offset="1" stopColor="#f3d98a" /></linearGradient></defs>
      <rect x="8" y="8" width={W - 16} height={H - 16} rx="6" fill="none" stroke={`url(#${id}-gold)`} strokeWidth="16" />
      <rect x="22" y="22" width={W - 44} height={H - 44} rx="3" fill="none" stroke="#b78a37" strokeWidth="2" />
      <g stroke="#b78a37">
        {[[10, 10], [W - 10, 10], [10, H - 10], [W - 10, H - 10]].map(([x, y]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}><circle r="15" fill="#f4dc8e" strokeWidth="3" /><circle r="6" fill="#e7a3a0" strokeWidth="2" /></g>)}
        {[[200, 8], [200, H - 8], [8, 230], [W - 8, 230]].map(([x, y]) => <path key={`${x}-${y}`} d="M0-11 11 0 0 11-11 0Z" fill="#f4dc8e" strokeWidth="2.5" transform={`translate(${x} ${y})`} />)}
      </g>
    </g>
    case 'film': return <g data-frame="film">
      <path fillRule="evenodd" d={`M0 0h${W}v${H}H0ZM44 20h${W - 88}v${H - 40}H44Z`} fill="#27262c" />
      <g fill="#f4efe3">{FILM_HOLES.map((y) => <g key={y}><rect x="14" y={y} width="16" height="22" rx="4" /><rect x={W - 30} y={y} width="16" height="22" rx="4" /></g>)}</g>
      <rect x="44" y="20" width={W - 88} height={H - 40} fill="none" stroke="#f0b64a" strokeWidth="2" />
    </g>
    case 'stars': return <g data-frame="stars">
      <rect x="7" y="7" width={W - 14} height={H - 14} rx="16" fill="none" stroke="#c9bdf0" strokeWidth="14" />
      <g fill="#fff3ad" stroke="#d3a744" strokeWidth=".6" strokeLinejoin="round">{STAR_BORDER.map(([x, y], index) => <path key={`${x}-${y}`} d={TWINKLE} transform={`translate(${x} ${y}) scale(${index % 2 ? 2.2 : 3})`} />)}</g>
    </g>
    case 'scallop': return <g data-frame="scallop">
      <rect x="12" y="12" width={W - 24} height={H - 24} rx="14" fill="none" stroke="#fbd5df" strokeWidth="10" />
      <g stroke="#e79ab0" strokeWidth="2.5">{SCALLOPS.map(([x, y], index) => <circle key={`${x}-${y}`} cx={x} cy={y} r="17" fill={index % 2 ? '#fff' : '#fbd5df'} />)}</g>
    </g>
    case 'paws': return <g data-frame="paws">
      <rect x="9" y="9" width={W - 18} height={H - 18} rx="18" fill="none" stroke="#f3e3d0" strokeWidth="16" />
      <g fill="#b78d6f">{PAW_BORDER.map(([x, y], index) => <path key={`${x}-${y}`} d={PAW} transform={`translate(${x} ${y}) rotate(${index % 2 ? 14 : -14}) scale(.85)`} />)}</g>
    </g>
  }
}

// Stickers are drawn around 0,0, about as big as a fingertip.
export function StickerArt({ kind }: { kind: StickerKind }) {
  switch (kind) {
    case 'heart': return <g stroke="#c4627f" strokeWidth="3" strokeLinejoin="round"><path d={HEART} fill="#f39bb4" /><path d="M-11-12q-6 2-6 8" fill="none" stroke="#fff" strokeLinecap="round" opacity=".8" /></g>
    case 'star': return <path d="M0-23 7-7 24-6 11 5 15 22 0 13-15 22-11 5-24-6-7-7Z" fill="#f8d66d" stroke="#c99a3e" strokeWidth="3" strokeLinejoin="round" />
    case 'sparkle': return <g fill="#fff3ad" stroke="#d3a744" strokeLinejoin="round">
      <path d="M0-24C3-6 6-3 24 0 6 3 3 6 0 24-3 6-6 3-24 0-6-3-3-6 0-24Z" strokeWidth="2.5" />
      <path d={TWINKLE} strokeWidth="1" transform="translate(16 -16) scale(1.3)" />
    </g>
    case 'flower': return <g stroke="#c56f8b" strokeWidth="2.5">
      {PETALS.map((turn) => <ellipse key={turn} cy="-11" rx="8" ry="11" fill="#f7b8ca" transform={`rotate(${turn})`} />)}
      <circle r="7.5" fill="#f6d36e" stroke="#c9963f" />
    </g>
    case 'rainbow': return <g fill="none">
      {([[20, '#ef9c9e'], [14, '#f6d27c'], [8, '#9fd2a6']] as const).map(([radius, color]) => <path key={radius} d={`M${-radius} 8a${radius} ${radius} 0 0 1 ${2 * radius} 0`} stroke={color} strokeWidth="6" />)}
      <g fill="#fff" stroke="#9ab4c4" strokeWidth="2"><circle cx="-20" cy="11" r="7" /><circle cx="-12" cy="13" r="6" /><circle cx="20" cy="11" r="7" /><circle cx="12" cy="13" r="6" /></g>
    </g>
    case 'cloud': return <g>
      <path d={CLOUD} fill="#fff" stroke="#8fb0c3" strokeWidth="4" strokeLinejoin="round" transform="translate(-1 7) scale(.62)" />
      <g fill="#7f9fb2"><circle cx="-7" cy="1" r="2" /><circle cx="7" cy="1" r="2" /></g>
      <path d="M-4 6q4 3 8 0" fill="none" stroke="#7f9fb2" strokeWidth="2" strokeLinecap="round" />
    </g>
    case 'balloon': return <g>
      <path d="M0 18q-6 8 2 16" fill="none" stroke="#7d8f9a" strokeWidth="2" strokeLinecap="round" />
      <ellipse cy="-4" rx="15" ry="19" fill="#9fd1ec" stroke="#5f97b6" strokeWidth="3" />
      <path d="M-4 15h8l-4 5Z" fill="#9fd1ec" stroke="#5f97b6" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="-6" cy="-11" rx="4" ry="6" fill="#fff" opacity=".7" />
    </g>
    case 'paw': return <g fill="#a47c5f"><ellipse cy="8" rx="12" ry="10" /><circle cx="-14" cy="-6" r="5.5" /><circle cx="-5" cy="-14" r="5.5" /><circle cx="5" cy="-14" r="5.5" /><circle cx="14" cy="-6" r="5.5" /></g>
    case 'crown': return <g stroke="#c99a3e" strokeWidth="3" strokeLinejoin="round">
      <path d="M-22 15-25-12-11 0 0-17 11 0 25-12 22 15Z" fill="#f8d66d" />
      <path d="M-22 8h44" fill="none" strokeWidth="2.5" />
      <g fill="#ef8fa9" strokeWidth="2"><circle cx="-25" cy="-13" r="4" /><circle cy="-18" r="4" /><circle cx="25" cy="-13" r="4" /></g>
      <circle cy="1" r="3.5" fill="#9fd1ec" strokeWidth="2" />
    </g>
    case 'partyhat': return <g strokeLinejoin="round">
      <path d="M0-22 19 18h-38Z" fill="#f4a9bd" stroke="#c96f8a" strokeWidth="3" />
      <g stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity=".85"><path d="M-6-6 11 6M-11 5 6 15" /></g>
      <path d="M-19 18q19 7 38 0" fill="none" stroke="#c96f8a" strokeWidth="3" strokeLinecap="round" />
      <circle cy="-23" r="5.5" fill="#f7d27a" stroke="#c99a3e" strokeWidth="2.5" />
    </g>
    case 'sunglasses': return <g>
      <g fill="#3d3a4a" stroke="#26242e" strokeWidth="2.5"><rect x="-25" y="-9" width="21" height="17" rx="7" /><rect x="4" y="-9" width="21" height="17" rx="7" /></g>
      <path d="M-4-3q4-4 8 0M-25-4l-3-2M25-4l3-2" fill="none" stroke="#26242e" strokeWidth="3" strokeLinecap="round" />
      <g stroke="#fff" strokeWidth="2.5" strokeLinecap="round" opacity=".75"><path d="M-21-4l4-2M8-4l4-2" /></g>
    </g>
    case 'bow': return <g stroke="#c4627f" strokeWidth="3" strokeLinejoin="round">
      <path d="M-3 4-9 20l7-3 3 6 2-17Z" fill="#ee8fab" />
      <path d="M0 0C-8-16-26-14-25 0-26 14-8 16 0 0Z" fill="#f39bb4" /><path d="M0 0C8-16 26-14 25 0 26 14 8 16 0 0Z" fill="#f39bb4" />
      <ellipse rx="5.5" ry="7" fill="#ee8fab" />
    </g>
    case 'butterfly': return <g strokeLinejoin="round" strokeWidth="2.5">
      <g stroke="#7e6bb5"><path d="M0 0C-4-20-26-22-23-6-21 2-8 4 0 0Z" fill="#b7a5e3" /><path d="M0 0C4-20 26-22 23-6 21 2 8 4 0 0Z" fill="#b7a5e3" /></g>
      <g stroke="#d9728f"><path d="M0 0C-14 4-20 18-10 19-4 19-1 9 0 0Z" fill="#f3a6bd" /><path d="M0 0C14 4 20 18 10 19 4 19 1 9 0 0Z" fill="#f3a6bd" /></g>
      <ellipse cy="2" rx="2.4" ry="11" fill="#6a5a7e" stroke="none" />
      <path d="M0-8q-4-8-8-9M0-8q4-8 8-9" fill="none" stroke="#6a5a7e" strokeWidth="2" strokeLinecap="round" />
    </g>
    case 'moon': return <g><path d="M8-22A22 22 0 1 0 22 8 18 18 0 0 1 8-22Z" fill="#fff0bf" stroke="#d3a744" strokeWidth="3" strokeLinejoin="round" /><circle cx="-6" cy="4" r="2.5" fill="#e6c97a" /><circle cx="-1" cy="-9" r="1.8" fill="#e6c97a" /></g>
    case 'sun': return <g>
      <g stroke="#e0a64a" strokeWidth="4" strokeLinecap="round">{[0, 45, 90, 135, 180, 225, 270, 315].map((turn) => <path key={turn} d="M0-23v-1M0-18v-4" transform={`rotate(${turn})`} />)}</g>
      <circle r="14" fill="#f8d66d" stroke="#e0a64a" strokeWidth="3" />
      <g fill="#8a6a3a"><circle cx="-5" cy="-3" r="1.8" /><circle cx="5" cy="-3" r="1.8" /></g>
      <path d="M-5 3q5 5 10 0" fill="none" stroke="#8a6a3a" strokeWidth="2" strokeLinecap="round" />
    </g>
    case 'note': return <g fill="#7b6aa6">
      <ellipse cx="-9" cy="14" rx="7" ry="5.2" transform="rotate(-20 -9 14)" /><ellipse cx="11" cy="9" rx="7" ry="5.2" transform="rotate(-20 11 9)" />
      <path d="M-3 13V-16L18-22V7" fill="none" stroke="#7b6aa6" strokeWidth="3.4" strokeLinejoin="round" />
      <path d="M-3-16 18-22v8L-3-8Z" />
    </g>
    case 'icecream': return <g strokeLinejoin="round" transform="translate(0 2) scale(.9)">
      <path d="M-11-2 0 25 11-2Z" fill="#e8b878" stroke="#b98544" strokeWidth="3" />
      <path d="M-6 6 5 6M-3 14 3 14" stroke="#b98544" strokeWidth="2" strokeLinecap="round" />
      <path d="M-15-4q0-16 15-16t15 16q-5 5-8 0-3 5-7 0-4 5-7 0-3 5-8 0Z" fill="#f7b6c9" stroke="#c96f8a" strokeWidth="3" />
      <circle cy="-24" r="4.5" fill="#e0506b" stroke="#a83a52" strokeWidth="2" />
    </g>
    case 'cupcake': return <g strokeLinejoin="round">
      <path d="M-14 0-10 20H10L14 0Z" fill="#9fd3c0" stroke="#5f9f89" strokeWidth="3" />
      <path d="M-5 3-4 19M5 3 4 19" stroke="#5f9f89" strokeWidth="2" />
      <path d="M-16 0C-19-9-8-11-8-16-8-24 8-24 8-16 8-11 19-9 16 0Z" fill="#f7b6c9" stroke="#c96f8a" strokeWidth="3" />
      <circle cy="-23" r="4" fill="#e0506b" stroke="#a83a52" strokeWidth="2" />
      <g stroke="#fff" strokeWidth="2.5" strokeLinecap="round"><path d="M-8-5l2 1M3-9l2-1M7-2l2 1" /></g>
    </g>
    case 'yuzu': return <g>
      <circle cy="3" r="16" fill="#f6d049" stroke="#d3a02c" strokeWidth="3" />
      <g fill="#e6b836"><circle cx="-5" cy="8" r="1.4" /><circle cx="6" cy="10" r="1.4" /><circle cx="8" cy="0" r="1.4" /><circle cx="-8" cy="1" r="1.4" /></g>
      <path d="M-9-6q3-6 8-6" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      <path d="M0-12C2-18 9-20 15-17 12-11 5-9 0-12Z" fill="#7fb26a" stroke="#5f9150" strokeWidth="2" strokeLinejoin="round" />
    </g>
    case 'leaf': return <g transform="rotate(25)">
      <path d="M0-24C18-14 20 8 0 24-20 8-18-14 0-24Z" fill="#93c47d" stroke="#5f9150" strokeWidth="3" strokeLinejoin="round" />
      <path d="M0-18V24M0-4l8-7M0 6l9-8M0-4l-8-7M0 6l-9-8" fill="none" stroke="#5f9150" strokeWidth="2" strokeLinecap="round" />
    </g>
    case 'bubbles': return <g fill="#dff3f7" fillOpacity=".6" stroke="#8fc3d1" strokeWidth="2.5">
      <circle cx="-8" cy="6" r="13" /><circle cx="12" cy="-9" r="9" /><circle cx="8" cy="16" r="6" />
      <g fill="none" stroke="#fff" strokeLinecap="round" opacity=".9"><path d="M-15 1q2-5 7-6" /><path d="M8-13q2-3 5-3" /></g>
    </g>
    case 'burst': return <g>
      <path d={BURST} fill="#ffe27a" stroke="#e08a3c" strokeWidth="3" strokeLinejoin="round" />
      <path d="M0-9V3" stroke="#e0506b" strokeWidth="4.5" strokeLinecap="round" /><circle cy="10" r="2.6" fill="#e0506b" />
    </g>
  }
}

const FILTER_MATRICES: Partial<Record<Filter, string>> = {
  warm: '1.08 0 0 0 .02  0 1 0 0 0  0 0 .88 0 0  0 0 0 1 0',
  cool: '.9 0 0 0 0  0 1 0 0 0  0 0 1.1 0 .02  0 0 0 1 0',
  vintage: '.9 .15 .05 0 .04  .1 .8 .1 0 .04  .08 .15 .65 0 .08  0 0 0 1 0',
  sepia: '.393 .769 .189 0 0  .349 .686 .168 0 0  .272 .534 .131 0 0  0 0 0 1 0',
  rose: '1.08 0 0 0 .03  0 .94 0 0 0  .04 0 1.04 0 .03  0 0 0 1 0',
}

// A color look for the background and the friends, covering the whole picture.
export function FilterDefs({ id, kind }: { id: string; kind: Filter }) {
  if (kind === 'none') return null
  const matrix = FILTER_MATRICES[kind]
  return <filter id={id} x="0" y="0" width={W} height={H} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    {matrix && <feColorMatrix values={matrix} />}
    {kind === 'mono' && <feColorMatrix type="saturate" values="0" />}
    {kind === 'vivid' && <>
      <feColorMatrix type="saturate" values="1.55" />
      <feComponentTransfer><feFuncR type="linear" slope="1.08" intercept="-.04" /><feFuncG type="linear" slope="1.08" intercept="-.04" /><feFuncB type="linear" slope="1.08" intercept="-.04" /></feComponentTransfer>
    </>}
    {kind === 'dreamy' && <>
      <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="soft" />
      <feComposite in="soft" in2="SourceGraphic" operator="arithmetic" k1="0" k2=".55" k3=".5" k4="0" />
      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1" />
    </>}
  </filter>
}

// Something laid over the whole picture, in front of the friends.
export function EffectArt({ kind }: { kind: Effect }) {
  const id = useId().replace(/:/g, '')
  switch (kind) {
    case 'none': return null
    case 'vignette': return <g data-effect="vignette">
      <defs><radialGradient id={`${id}-vignette`} cx=".5" cy=".5" r=".75"><stop offset=".5" stopColor="#4a3326" stopOpacity="0" /><stop offset="1" stopColor="#4a3326" stopOpacity=".55" /></radialGradient></defs>
      <rect width={W} height={H} fill={`url(#${id}-vignette)`} />
    </g>
    case 'sunbeams': return <g data-effect="sunbeams">
      <defs><linearGradient id={`${id}-beam`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff8d8" stopOpacity=".6" /><stop offset="1" stopColor="#fff8d8" stopOpacity="0" /></linearGradient></defs>
      <circle r="120" fill="#fff4c0" opacity=".32" />
      <g fill={`url(#${id}-beam)`}><path d="M0 0H46L250 460H140Z" /><path d="M70 0H104L340 460H282Z" /><path d="M0 96V132L120 460H60Z" /></g>
    </g>
    case 'bokeh': return <g data-effect="bokeh">{BOKEH.map(([x, y, r, color]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={color} fillOpacity=".3" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />)}</g>
    case 'snowfall': return <g data-effect="snowfall" fill="#fff" opacity=".9">{SNOW.map(({ n, x, y }) => <circle key={n} cx={x} cy={y} r={1.8 + (n % 3) * 0.9} />)}</g>
    case 'petals': return <g data-effect="petals">{FALLING_PETALS.map(({ n, x, y }) => <ellipse key={n} cx={x} cy={y} rx="5" ry="8" fill={n % 2 ? '#fbd2de' : '#f6b3c6'} opacity=".9" transform={`rotate(${n * 47} ${x} ${y})`} />)}</g>
    case 'glitter': return <g data-effect="glitter">{GLITTER.map(({ n, x, y }) => <path key={n} d={TWINKLE} fill={n % 2 ? '#fff' : '#ffe27a'} transform={`translate(${x} ${y}) scale(${0.8 + (n % 4) * 0.5})`} />)}</g>
  }
}

// The words on a picture, centered on height `y`.
export function CaptionArt({ text, style, y }: { text: string; style: CaptionStyle; y: number }) {
  switch (style) {
    case 'script': return <text data-caption="script" x="200" y={y + 10} textAnchor="middle" fontFamily={SCRIPT_FONT} fontSize="30" fill="#fff" stroke="#6d5a4a" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" {...squeeze(text, 30, 340)}>{text}</text>
    case 'bold': return <text data-caption="bold" x="200" y={y + 9} textAnchor="middle" fontFamily="'Arial Black','Trebuchet MS',Arial,sans-serif" fontWeight="800" fontSize="26" letterSpacing="1" fill="#fff" stroke="#4d4a40" strokeWidth="7" strokeLinejoin="round" paintOrder="stroke" {...squeeze(text.toUpperCase(), 26, 340)}>{text.toUpperCase()}</text>
    case 'banner': return <g data-caption="banner">
      <path d={`M24 ${y - 22}H376l-18 22 18 22H24l18-22Z`} fill="#f29bb2" stroke="#c76683" strokeWidth="3" strokeLinejoin="round" />
      <text x="200" y={y + 8} textAnchor="middle" fontFamily={SANS_FONT} fontWeight="700" fontSize="24" fill="#fff" stroke="#b04e6c" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke" {...squeeze(text, 24, 290)}>{text}</text>
    </g>
    case 'pill': {
      const width = Math.max(110, Math.min(350, text.length * 13 + 40))
      return <g data-caption="pill">
        <rect x={200 - width / 2} y={y - 20} width={width} height="40" rx="20" fill="#fffdf4" fillOpacity=".95" stroke="#e1d6c2" strokeWidth="3" />
        <text x="200" y={y + 7} textAnchor="middle" fontFamily={SANS_FONT} fontWeight="600" fontSize="22" fill="#5f5a4a" {...squeeze(text, 22, width - 36)}>{text}</text>
      </g>
    }
  }
}
