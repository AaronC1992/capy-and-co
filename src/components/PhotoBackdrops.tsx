import { useId } from 'react'
import type { Background } from '../game/photoBooth'
import { across, CLOUD, H, PETALS, TWINKLE, W } from './photoArt'

const STARS = [[40, 40, 1.2], [110, 72, .8], [180, 30, 1], [252, 58, .7], [380, 150, 1], [30, 150, .9], [92, 210, .6], [362, 240, .8], [24, 290, 1.1], [380, 330, .7], [150, 120, .6], [232, 112, .5]]
const GARDEN_FLOWERS = [[34, 318, '#f3a6bd'], [86, 300, '#fff'], [322, 300, '#c7b4ea'], [372, 318, '#f3a6bd'], [28, 400, '#fff'], [70, 434, '#c7b4ea'], [340, 424, '#fff'], [378, 388, '#f7c08e'], [130, 444, '#f3a6bd'], [290, 446, '#f7c08e']] as const
const RAINBOW = [[196, '#f4a7a6'], [172, '#f7c79a'], [148, '#f5e39b'], [124, '#b8dea3'], [100, '#a7d1ea'], [76, '#c7b3e6']] as const
const PARTY_COLORS = ['#f29bb2', '#f7d27a', '#9fd3c0', '#b7a5e3', '#f6b28c']
// Little flags hung along the bunting string.
const FLAGS = [[20, 36], [60, 45], [100, 49], [140, 48], [180, 43], [220, 33], [260, 28], [300, 27], [340, 32], [380, 41]]
const CONFETTI = [[30, 92, 20], [80, 124, -30], [150, 82, 45], [250, 92, -15], [320, 122, 30], [372, 94, -40], [24, 240, 10], [376, 262, -20], [40, 362, 35], [360, 382, -35], [110, 200, 60], [290, 200, -60], [20, 440, 15], [380, 450, -10], [200, 112, 25], [130, 424, -25]]
const FLAKES = [[30, 40, 3], [90, 120, 2], [160, 60, 2.5], [230, 150, 2], [300, 50, 3], [370, 120, 2.5], [60, 230, 2], [340, 250, 3], [120, 300, 2.5], [280, 330, 2], [20, 340, 3], [380, 360, 2], [200, 90, 2], [250, 240, 2]] as const
const LEAVES = [[60, 90, 30, '#e8a05a'], [140, 160, -40, '#d9783f'], [250, 70, 60, '#c9553a'], [320, 150, -20, '#e8a05a'], [90, 260, 80, '#c9553a'], [350, 270, 20, '#d9783f'], [200, 200, -60, '#e8a05a'], [40, 360, 10, '#d9783f'], [370, 380, -50, '#c9553a']] as const
const LEAF = 'M0-8C7-4 8 4 0 9-8 4-7-4 0-8Z'
const BUBBLES = [[60, 380, 10], [88, 330, 6], [330, 360, 12], [352, 300, 7], [300, 200, 5], [70, 160, 8], [210, 120, 6]] as const
// Buildings as [left, top, width].
const FAR_CITY = [[-6, 180, 72], [56, 150, 58], [110, 200, 66], [170, 160, 60], [224, 196, 72], [292, 140, 62], [348, 184, 66]] as const
const NEAR_CITY = [[10, 250, 82], [100, 226, 62], [302, 236, 66], [366, 266, 50]] as const
const STREET = 412
const CITY_WINDOWS = NEAR_CITY.flatMap(([x, top, width]) => {
  const cols = Math.floor((width - 10) / 16)
  const rows = Math.floor((STREET - top - 14) / 20)
  return Array.from({ length: cols * rows }, (_, n) => [x + 8 + (n % cols) * 16, top + 12 + Math.floor(n / cols) * 20, (n * 7 + x) % 5 !== 0] as const)
})
const STRING_LIGHTS = [[26, 52], [66, 63], [106, 69], [146, 71], [186, 68], [226, 64], [266, 62], [306, 65], [346, 70], [386, 76]] as const
const FLAME = 'M0 8C-14 8-16-6-8-18-6-10-2-10 0-24 8-12 16-6 12 4 10 8 6 8 0 8Z'

function Fir({ x, y, scale }: { x: number; y: number; scale: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x="-5" y="22" width="10" height="16" fill="#8a6b55" />
    <path d="M0-62 22-26H-22Z" fill="#8fbca9" /><path d="M0-42 28-2H-28Z" fill="#7aae99" /><path d="M0-20 34 26H-34Z" fill="#679e89" />
    <path d="M0-62 9-48q-9 4-18 0ZM0-42 14-28q-14 4-28 0Z" fill="#fff" />
  </g>
}

function Mushroom({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <rect x="-4" y="-2" width="8" height="12" rx="3" fill="#f7eedc" /><path d="M-13 0a13 12 0 0 1 26 0Z" fill="#e8737f" />
    <g fill="#fff"><circle cx="-5" cy="-5" r="2" /><circle cx="4" cy="-7" r="2" /></g>
  </g>
}

// The pictures behind the capybara. `tint` is the friend's own color, used by the plain studio.
export function BackgroundArt({ kind, tint }: { kind: Background; tint: string }) {
  const id = useId().replace(/:/g, '')
  const sky = (a: string, b: string, c?: string) => <defs><linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor={a} />{c && <stop offset=".55" stopColor={c} />}<stop offset="1" stopColor={b} /></linearGradient></defs>
  const paint = <rect width={W} height={H} fill={`url(#${id}-sky)`} />
  switch (kind) {
    case 'studio': return <g data-background="studio">
      <rect width={W} height={H} fill={tint} />
      <circle cx="200" cy="215" r="175" fill="#fff" opacity=".32" />
      <path d="M0 404q200-26 400 0v56H0Z" fill="#6c6850" opacity=".06" />
    </g>
    case 'beach': return <g data-background="beach">
      {sky('#a8dcef', '#e6f6f3')}{paint}
      <circle cx="322" cy="78" r="56" fill="#ffe7a0" opacity=".45" /><circle cx="322" cy="78" r="36" fill="#ffd977" />
      <path d={CLOUD} fill="#fff" opacity=".9" transform="translate(84 92) scale(1.1)" />
      <path d="M0 262q50-10 100 0t100 0 100 0 100 0v90H0Z" fill="#7cc4d6" />
      <path d="M0 290q50-9 100 0t100 0 100 0 100 0" fill="none" stroke="#fff" strokeWidth="4" opacity=".55" />
      <path d="M0 334q110-26 210-8t190-6v140H0Z" fill="#f2dcac" />
      <g fill="#e3c487">{[[40, 400], [120, 432], [250, 442], [330, 410], [372, 446]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}</g>
    </g>
    case 'stars': return <g data-background="stars">
      {sky('#28345f', '#5d4f8e')}{paint}
      <circle cx="320" cy="80" r="32" fill="#fff0bf" /><circle cx="336" cy="68" r="28" fill="#2c3762" />
      <g fill="#fff4c9">{STARS.map(([x, y, size]) => <path key={`${x}-${y}`} d={TWINKLE} transform={`translate(${x} ${y}) scale(${size * 1.4})`} />)}</g>
      <path d="M0 392q110-44 220-14t180-18v100H0Z" fill="#202a4d" opacity=".7" />
    </g>
    case 'garden': return <g data-background="garden">
      {sky('#d4eef7', '#f2f9ee')}{paint}
      <circle cx="74" cy="74" r="30" fill="#ffe08f" />
      <path d={CLOUD} fill="#fff" transform="translate(300 84)" />
      <path d="M0 290q120-62 240-22t160-12v204H0Z" fill="#bcdca4" />
      <path d="M0 356q140-42 280-8t120-4v116H0Z" fill="#9dca86" />
      {GARDEN_FLOWERS.map(([x, y, color]) => <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
        <path d="M0 0v13" stroke="#6f9f5e" strokeWidth="2.5" />
        <g fill={color} stroke="#d1a6b4" strokeWidth=".8">{PETALS.map((turn) => <circle key={turn} cy="-5" r="4" transform={`rotate(${turn})`} />)}</g>
        <circle r="3" fill="#f7d36d" />
      </g>)}
    </g>
    case 'rainbow': return <g data-background="rainbow">
      <rect width={W} height={H} fill="#fdf3ec" />
      <g fill="none" strokeWidth="24">{RAINBOW.map(([radius, color]) => <path key={radius} d={`M${200 - radius} 340a${radius} ${radius} 0 0 1 ${2 * radius} 0`} stroke={color} />)}</g>
      <g fill="#fff" stroke="#e3ddd4" strokeWidth="2"><path d={CLOUD} transform="translate(54 334) scale(1.5)" /><path d={CLOUD} transform="translate(346 334) scale(-1.5 1.5)" /></g>
      <path d="M0 410q200-24 400 0v50H0Z" fill="#f3e4d6" />
    </g>
    case 'party': return <g data-background="party">
      {sky('#fbe3ec', '#fdf0e4')}{paint}
      {CONFETTI.map(([x, y, turn], index) => <rect key={`${x}-${y}`} x="-6" y="-3" width="12" height="6" rx="2" fill={PARTY_COLORS[index % PARTY_COLORS.length]} transform={`translate(${x} ${y}) rotate(${turn})`} />)}
      {([[46, 160, '#f4a9bd', '#c96f8a'], [354, 176, '#a9d3ec', '#5f97b6']] as const).map(([x, y, fill, line]) => <g key={x} transform={`translate(${x} ${y})`}>
        <path d="M0 36q-9 30 4 62" fill="none" stroke="#9a8a7a" strokeWidth="1.5" />
        <ellipse rx="26" ry="32" fill={fill} stroke={line} strokeWidth="2.5" /><path d="M-5 31h10l-5 7Z" fill={fill} stroke={line} strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="-9" cy="-12" rx="6" ry="9" fill="#fff" opacity=".55" />
      </g>)}
      <path d="M-10 26q105 40 210 12t210 14" fill="none" stroke="#b9a08e" strokeWidth="2" />
      {FLAGS.map(([x, y], index) => <path key={x} d="M-14 0h28L0 28Z" fill={PARTY_COLORS[index % PARTY_COLORS.length]} transform={`translate(${x} ${y})`} />)}
    </g>
    case 'sunset': return <g data-background="sunset">
      {sky('#f08fa0', '#fde7b8', '#f8c08c')}{paint}
      <circle cx="200" cy="292" r="96" fill="#fff0b8" opacity=".35" /><circle cx="200" cy="292" r="62" fill="#fff3c4" />
      <path d={CLOUD} fill="#fde0d0" opacity=".85" transform="translate(76 100) scale(1.2)" />
      <path d={CLOUD} fill="#fde0d0" opacity=".7" transform="translate(320 168) scale(.9)" />
      <g fill="none" stroke="#7b5a78" strokeWidth="2.5" strokeLinecap="round"><path d="M250 70q6-6 12 0q6-6 12 0" /><path d="M290 98q5-5 10 0q5-5 10 0" /></g>
      <path d="M0 316q70-34 150-8t130-10 120 14v148H0Z" fill="#c9849f" />
      <path d="M0 356q120-40 230-10t170-6v120H0Z" fill="#9b6b92" />
      <path d="M0 408q200-30 400 0v52H0Z" fill="#6f5380" />
    </g>
    case 'forest': return <g data-background="forest">
      {sky('#d7ecd0', '#f2f6dc')}{paint}
      <g fill="#b9d9ad"><ellipse cx="90" cy="190" rx="90" ry="64" /><ellipse cx="300" cy="170" rx="100" ry="70" /><ellipse cx="200" cy="230" rx="110" ry="60" /></g>
      <g fill="#fffbe0" opacity=".28"><path d="M120 0h40L90 330H30Z" /><path d="M220 0h30l-60 330h-50Z" /><path d="M310 0h24l-52 330h-40Z" /></g>
      {([[34, '#8cbf7c', 40], [366, '#78ab6a', -40]] as const).map(([x, leaf, lean]) => <g key={x}>
        <rect x={x - 17} y="120" width="34" height="320" rx="10" fill="#97775c" />
        <circle cx={x} cy="110" r="64" fill={leaf} /><circle cx={x + lean} cy="150" r="46" fill={leaf} />
      </g>)}
      <path d="M0 384q200-46 400-6v82H0Z" fill="#a9d08e" /><path d="M0 430q200-30 400 0v30H0Z" fill="#8fbf7a" />
      <Mushroom x={84} y={424} /><Mushroom x={318} y={436} />
    </g>
    case 'snow': return <g data-background="snow">
      {sky('#c9def0', '#eef5fb')}{paint}
      <circle cx="320" cy="90" r="34" fill="#fff" opacity=".75" />
      <path d="M0 300q100-50 200-14t200-22v196H0Z" fill="#dce9f4" />
      <Fir x={56} y={310} scale={1} /><Fir x={352} y={326} scale={1.2} /><Fir x={116} y={338} scale={.7} />
      <path d="M0 372q120-34 240-6t160-8v102H0Z" fill="#fff" /><path d="M0 420q200-26 400 0v40H0Z" fill="#e6eff8" />
      <g fill="#fff">{FLAKES.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>
    </g>
    case 'space': return <g data-background="space">
      {sky('#1b1745', '#4a3380')}{paint}
      <ellipse cx="90" cy="130" rx="110" ry="60" fill="#e37bb4" opacity=".18" /><ellipse cx="320" cy="260" rx="100" ry="70" fill="#6bb3e8" opacity=".16" />
      <g fill="#fff4c9">{STARS.map(([x, y, size]) => <path key={`${x}-${y}`} d={TWINKLE} transform={`translate(${x} ${y}) scale(${size * 1.4})`} />)}</g>
      <g transform="translate(318 96) rotate(-18)">
        <ellipse rx="56" ry="13" fill="none" stroke="#f8d8a8" strokeWidth="5" opacity=".7" />
        <circle r="34" fill="#f0a889" /><path d="M-32-8q32-12 64 0M-30 12q30 10 60 0" fill="none" stroke="#e48a7a" strokeWidth="4" />
        <path d="M-56 0a56 13 0 0 0 112 0" fill="none" stroke="#f8d8a8" strokeWidth="5" />
      </g>
      <circle cx="70" cy="250" r="14" fill="#9fd3c0" /><circle cx="65" cy="245" r="4" fill="#cdeadd" />
      <path d="M0 400q100-34 200-8t200-20v88H0Z" fill="#6a5a9e" />
      <g fill="#594a8c"><ellipse cx="80" cy="424" rx="26" ry="7" /><ellipse cx="320" cy="430" rx="32" ry="8" /><ellipse cx="200" cy="448" rx="20" ry="5" /></g>
    </g>
    case 'underwater': return <g data-background="underwater">
      {sky('#9fe0ea', '#3a93bd')}{paint}
      <g fill="#fff" opacity=".14"><path d="M60 0h50L40 330H-20Z" /><path d="M190 0h40l-54 330h-52Z" /><path d="M320 0h34l-50 330h-48Z" /></g>
      <g fill="none" stroke="#fff" opacity=".8" strokeWidth="2">{BUBBLES.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>
      <g fill="none" stroke="#5fae7e" strokeWidth="9" strokeLinecap="round">{[30, 54, 352, 376].map((x) => <path key={x} d={`M${x} 450q-16-34 0-66t0-66`} />)}</g>
      {([[80, 230, 1], [330, 140, -1]] as const).map(([x, y, flip]) => <g key={x} transform={`translate(${x} ${y}) scale(${flip} 1)`}>
        <ellipse rx="16" ry="9" fill="#f6a85a" /><path d="M14 0l14-9v18Z" fill="#f08a4a" /><circle cx="-8" cy="-2" r="2" fill="#4a3a30" />
      </g>)}
      <path d="M0 420q100-22 200-6t200-14v60H0Z" fill="#f1dcae" />
      <path d="M312 440v-40m0 18-12-14m12 8 12-16" fill="none" stroke="#f08fa0" strokeWidth="6" strokeLinecap="round" />
    </g>
    case 'autumn': return <g data-background="autumn">
      {sky('#fbe3c2', '#fdf2de')}{paint}
      <circle cx="320" cy="80" r="40" fill="#fff1c4" opacity=".7" />
      {([[50, 1, '#e8a05a'], [350, 1.15, '#d9783f']] as const).map(([x, scale, leaf]) => <g key={x} transform={`translate(${x} 360) scale(${scale})`}>
        <path d="M-9 80 -6-70h12L9 80Z" fill="#8f6a4e" />
        <circle cy="-92" r="58" fill={leaf} /><circle cx="-40" cy="-60" r="38" fill="#c9553a" /><circle cx="42" cy="-62" r="40" fill="#e8a05a" />
      </g>)}
      <path d="M0 388q200-42 400-4v76H0Z" fill="#d8b588" />
      <g>{LEAVES.map(([x, y, turn, color]) => <path key={`${x}-${y}`} d={LEAF} fill={color} transform={`translate(${x} ${y}) rotate(${turn}) scale(1.6)`} />)}</g>
    </g>
    case 'cafe': return <g data-background="cafe">
      <rect width={W} height={H} fill="#f5e6d3" />
      <rect y="300" width={W} height="160" fill="#c98f6a" />
      <g stroke="#a8714f" strokeWidth="3" opacity=".55">{[0, 100, 200, 300, 400].map((x) => <path key={x} d={`M${x} 300V460`} />)}</g>
      <rect y="296" width={W} height="10" fill="#8b6a52" />
      <path d="M262 200V100a46 46 0 0 1 92 0v100Z" fill="#bfe3f0" stroke="#8b6a52" strokeWidth="6" /><path d="M308 54v146M262 126h92" stroke="#8b6a52" strokeWidth="4" />
      <rect x="252" y="198" width="112" height="9" rx="3" fill="#8b6a52" />
      <g transform="translate(284 198)"><rect x="-10" y="-14" width="20" height="14" rx="3" fill="#d58a6a" /><g fill="#8dbb76"><ellipse cx="-4" cy="-24" rx="5" ry="11" /><ellipse cx="5" cy="-26" rx="5" ry="12" /></g></g>
      <rect x="20" y="150" width="150" height="8" rx="2" fill="#8b6a52" />
      {[[40, '#9fd3c0'], [86, '#f29bb2'], [132, '#f7d27a']].map(([x, color]) => <g key={x} transform={`translate(${x} 150)`}>
        <rect x="-12" y="-20" width="24" height="20" rx="5" fill={color as string} /><path d="M12-14h6a5 5 0 0 1 0 12h-6" fill="none" stroke={color as string} strokeWidth="3" />
      </g>)}
      {[60, 330].map((x) => <g key={x}>
        <path d={`M${x} 0V40`} stroke="#8b6a52" strokeWidth="2" /><circle cx={x} cy="66" r="34" fill="#ffd98a" opacity=".25" />
        <path d={`M${x - 20} 54a20 20 0 0 1 40 0Z`} fill="#e9b45a" stroke="#b78a37" strokeWidth="2" />
      </g>)}
      <path d="M0 410h400" stroke="#8b6a52" strokeWidth="3" opacity=".4" />
    </g>
    case 'springs': return <g data-background="springs">
      {sky('#2d4a63', '#6ea0a8')}{paint}
      <g fill="#fff4c9">{STARS.slice(0, 7).map(([x, y, size]) => <path key={`${x}-${y}`} d={TWINKLE} transform={`translate(${x} ${y}) scale(${size})`} />)}</g>
      <g>{across(9, 20, 380).map((x) => <g key={x}><rect x={x - 9} y="150" width="18" height="190" rx="8" fill="#b9c78e" stroke="#8d9a62" strokeWidth="2" /><path d={`M${x - 9} 200h18M${x - 9} 280h18`} stroke="#8d9a62" strokeWidth="2" /></g>)}</g>
      <g transform="translate(330 120)"><path d="M0-40V0" stroke="#7a5a42" strokeWidth="2" /><circle cy="22" r="34" fill="#ffd27a" opacity=".3" /><rect x="-13" y="2" width="26" height="40" rx="9" fill="#f0b25c" stroke="#a8714f" strokeWidth="2.5" /></g>
      <path d="M0 322q200-30 400 0v138H0Z" fill="#7fd0d0" />
      <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".5"><path d="M30 360q30-8 60 0M290 372q40-8 80 0M140 410q50-10 100 0" /></g>
      <g fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".38"><path d="M70 320q-16-24 0-46t0-44" /><path d="M330 330q-16-24 0-46t0-44" /></g>
      <g><ellipse cx="22" cy="352" rx="40" ry="26" fill="#8a8d94" /><ellipse cx="60" cy="372" rx="26" ry="16" fill="#a5a8ad" /><ellipse cx="380" cy="360" rx="42" ry="28" fill="#8a8d94" /><ellipse cx="344" cy="380" rx="24" ry="14" fill="#a5a8ad" /></g>
    </g>
    case 'stage': return <g data-background="stage">
      {sky('#3b2252', '#5a2f6a')}{paint}
      <path d="M170 0h60L330 400H70Z" fill="#fff6d0" opacity=".2" /><ellipse cx="200" cy="404" rx="130" ry="22" fill="#fff6d0" opacity=".25" />
      <path d="M0 392h400v68H0Z" fill="#8d5b3b" /><path d="M0 416h400M0 440h400" stroke="#6d4228" strokeWidth="2" opacity=".6" />
      <path d="M0 0h92q-20 120-8 230t-12 170H0Z" fill="#b8344f" /><path d="M400 0h-92q20 120 8 230t12 170h72Z" fill="#b8344f" />
      <g fill="none" stroke="#8e2740" strokeWidth="3" opacity=".6"><path d="M26 0q-8 160 4 400M56 0q-10 150 2 400" /><path d="M374 0q8 160-4 400M344 0q10 150-2 400" /></g>
      <path d={`M0 0h400v30${'a25 14 0 0 1-50 0'.repeat(8)}Z`} fill="#9a2842" />
    </g>
    case 'candy': return <g data-background="candy">
      {sky('#fbd6e6', '#e8ddf8')}{paint}
      <path d={CLOUD} fill="#fff" opacity=".7" transform="translate(200 150) scale(1.3)" />
      {([[60, 190, '#f29bb2'], [344, 170, '#9fd3c0']] as const).map(([x, y, color]) => <g key={x} transform={`translate(${x} ${y})`}>
        <rect x="-3" y="20" width="6" height="190" rx="3" fill="#f4eadf" />
        <circle r="32" fill={color} /><path d="M0 0a6 6 0 0 1 12 0 12 12 0 0 1-24 0 18 18 0 0 1 36 0 24 24 0 0 1-48 0" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      </g>)}
      {([[40, 440, 70, 46, '#f7b9ca'], [150, 452, 80, 44, '#c8b8ec'], [270, 448, 76, 48, '#9fd3c0'], [368, 440, 64, 44, '#f7d27a']] as const).map(([x, y, rx, ry, color]) => <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} fill={color} />)}
      <g fill="#fff">{[[40, 410], [100, 430], [160, 420], [240, 424], [300, 414], [360, 410], [210, 444]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" />)}</g>
      <rect width={W} height="26" fill="#fff" />
      {across(9, 20, 380).map((x, index) => <rect key={x} x={x - 10} width="20" height={34 + (index % 3) * 18} rx="10" fill="#fff" />)}
    </g>
    case 'city': return <g data-background="city">
      {sky('#ecc5d8', '#fbe6d3')}{paint}
      <circle cx="80" cy="90" r="22" fill="#fff4cf" />
      <g fill="#b8aed0">{FAR_CITY.map(([x, top, width]) => <rect key={x} x={x} y={top} width={width} height={STREET - top} />)}</g>
      <g fill="#6f6c92">{NEAR_CITY.map(([x, top, width]) => <rect key={x} x={x} y={top} width={width} height={STREET - top} rx="3" />)}</g>
      {CITY_WINDOWS.map(([x, y, lit]) => <rect key={`${x}-${y}`} x={x} y={y} width="8" height="11" rx="1.5" fill={lit ? '#ffe08a' : '#8b88ad'} />)}
      <rect y={STREET} width={W} height={H - STREET} fill="#55587a" /><path d={`M0 ${STREET + 30}h400`} stroke="#f3dfa0" strokeWidth="3" strokeDasharray="22 16" opacity=".7" />
      {[60, 340].map((x) => <g key={x}><path d={`M${x} ${STREET}V300`} stroke="#3f4163" strokeWidth="4" /><circle cx={x} cy="296" r="22" fill="#ffe08a" opacity=".3" /><circle cx={x} cy="296" r="7" fill="#ffe9a8" /></g>)}
    </g>
    case 'fireside': return <g data-background="fireside">
      {sky('#4b2f34', '#8a5a45')}{paint}
      <defs><radialGradient id={`${id}-glow`} cx=".5" cy="1" r=".85"><stop stopColor="#ffb25c" stopOpacity=".55" /><stop offset="1" stopColor="#ffb25c" stopOpacity="0" /></radialGradient></defs>
      <rect width={W} height={H} fill={`url(#${id}-glow)`} />
      <rect x="24" y="96" width="88" height="120" rx="4" fill="#26324f" stroke="#7a5640" strokeWidth="6" /><path d="M68 96v120M24 156h88" stroke="#7a5640" strokeWidth="4" />
      <circle cx="90" cy="124" r="10" fill="#fff0bf" /><circle cx="95" cy="120" r="9" fill="#26324f" />
      <path d="M-10 26q105 40 210 12t210 14" fill="none" stroke="#5b4033" strokeWidth="2" />
      {STRING_LIGHTS.map(([x, y]) => <g key={x}><circle cx={x} cy={y + 6} r="12" fill="#ffe29a" opacity=".25" /><circle cx={x} cy={y + 6} r="4.5" fill="#ffe9ad" /></g>)}
      <rect x="290" y="196" width="92" height="8" rx="2" fill="#6b4a38" />
      {[[310, 26], [338, 34], [364, 22]].map(([x, h]) => <g key={x}><rect x={x - 7} y={196 - h} width="14" height={h} rx="3" fill="#f6ead2" /><ellipse cx={x} cy={196 - h - 6} rx="3.5" ry="6" fill="#ffc45e" /></g>)}
      <path d="M0 384q200-28 400 0v76H0Z" fill="#a6544a" /><g stroke="#e9b97a" strokeWidth="4" opacity=".6"><path d="M0 406q200-26 400 0M0 430q200-26 400 0" fill="none" /></g>
      <g transform="translate(338 410)">
        <rect x="-26" y="-2" width="52" height="9" rx="4" fill="#6b4a38" transform="rotate(-8)" /><rect x="-26" y="-2" width="52" height="9" rx="4" fill="#7d573f" transform="rotate(8)" />
        <path d={FLAME} fill="#f4863c" transform="translate(0 -2) scale(1.5)" /><path d={FLAME} fill="#ffd36a" transform="translate(0 0) scale(.85)" />
      </g>
    </g>
  }
}
