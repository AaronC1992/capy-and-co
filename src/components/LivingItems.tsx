import type { CSSProperties } from 'react'

const MIRROR_COLORS = ['#e6f6f5', '#8db9c8', '#eed9b6', '#b3a8cf', '#f4e6ef', '#98d4cf', '#c6cfe8']
// Each ring narrows toward the poles. Its mirrors turn edge-on at the rim, then pass behind the ball.
const MIRROR_ROWS = Array.from({ length: 7 }, (_, row) => {
  const top = -29 * Math.cos(Math.PI * row / 7), bottom = -29 * Math.cos(Math.PI * (row + 1) / 7)
  const width = Math.sin(Math.PI * (row + .5) / 7)
  return <g key={row} transform={`translate(0 ${top}) scale(${width} 1)`}>
    {Array.from({ length: 16 }, (_, tile) => <rect key={tile} className="disco-mirror" x="-5.15" y=".35" width="10.3" height={bottom - top - .7} rx=".7"
      style={{ '--longitude': `${(tile + (row % 2) / 2) * 22.5}deg` } as CSSProperties}
      fill={MIRROR_COLORS[(tile * 3 + row * 2 + (tile % 3) * row) % MIRROR_COLORS.length]} />)}
  </g>
})

function DiscoBall({ playing }: { playing: boolean }) {
  return <g className="disco" data-playing={playing}>
    <defs>
      <clipPath id="disco-globe"><circle r="29" /></clipPath>
      <radialGradient id="disco-light" cx=".32" cy=".26" r=".76">
        <stop stopColor="#fffdf1" stopOpacity=".84" /><stop offset=".43" stopColor="#fffdf1" stopOpacity="0" />
        <stop offset=".78" stopColor="#544b7c" stopOpacity=".12" /><stop offset="1" stopColor="#453b65" stopOpacity=".55" />
      </radialGradient>
    </defs>
    <g className="disco-reflections"><g className="disco-drift">
      {[[272, 103], [435, 245], [618, 83], [718, 207], [909, 54], [1033, 204], [1172, 154], [1307, 115], [1425, 271],
        [314, 454], [589, 477], [762, 448], [956, 485], [1128, 444], [1348, 467]].map(([x, y], i) =>
        <ellipse key={x} cx={x} cy={y} rx={y > 400 ? 14 : 6} ry={y > 400 ? 3.5 : 4} fill={['#e4aacc', '#95d6d2', '#f4cf85', '#bac0ec'][i % 4]} />)}
    </g></g>
    <g transform="translate(1100 0)"><g className="disco-lift">
      <path d="M0 -4v61" stroke="#756b79" strokeWidth="2.4" /><rect x="-5" y="54" width="10" height="8" rx="3" fill="#938998" />
      <g transform="translate(0 88)">
        <circle r="30" fill="#a6a1b8" stroke="#80768e" strokeWidth="1.5" />
        <g clipPath="url(#disco-globe)"><g className="disco-surface">{MIRROR_ROWS}</g></g>
        <circle r="29" fill="url(#disco-light)" />
        {[[-17, -17, 1], [20, 2, .74], [-6, 18, .58]].map(([x, y, size], i) =>
          <g key={x} transform={`translate(${x} ${y}) scale(${size})`}><path className="disco-glint" style={{ animationDelay: `${-i * .87}s` }}
            d="M0-8Q.8-1 7 0 1 .8 0 8-.8 1-7 0-1-.8 0-8Z" fill="#fffdf3" /></g>)}
      </g>
    </g></g>
  </g>
}

function RadioArt({ playing }: { playing: boolean }) {
  return <svg viewBox="0 -14 64 54" aria-hidden="true" focusable="false">
    <ellipse className="radio-glow" cx="32" cy="22" rx="46" ry="32" fill="#ffe7a3" opacity={playing ? .45 : 0} />
    <path d="M46 8 56-10" stroke="#8a7a6a" strokeWidth="1.6" strokeLinecap="round" /><circle cx="56" cy="-10" r="2" fill="#c97b5a" />
    <rect x="8" y="37" width="9" height="3" rx="1.5" fill="#86695a" /><rect x="47" y="37" width="9" height="3" rx="1.5" fill="#86695a" />
    <rect x="2" y="8" width="60" height="30" rx="7" fill="#a9cfc0" stroke="#86b0a0" strokeWidth="1.6" />
    <path d="M6 12q26-5 52 0" fill="none" stroke="#d3ebe0" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    <g className="radio-speaker">
      <rect x="8" y="13" width="26" height="20" rx="3.5" fill="#7ea596" stroke="#5f8a7b" strokeWidth="1" />
      <circle cx="21" cy="23" r="7.5" fill="none" stroke="#5f8a7b" strokeWidth="1.3" /><circle cx="21" cy="23" r="3" fill="#5f8a7b" />
      <path d="M12 16h18M12 30h18" stroke="#5f8a7b" strokeWidth="1" strokeLinecap="round" />
    </g>
    <rect x="39" y="13" width="17" height="9" rx="2" fill={playing ? '#fff0a8' : '#f3ecd6'} stroke="#86b0a0" strokeWidth="1" />
    <path d="M42 18h11" stroke="#c9b98f" strokeWidth=".8" /><path d="M49 14v7" stroke="#c97b5a" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="43" cy="29" r="3.3" fill="#f3ecd6" stroke="#6f998a" strokeWidth="1" /><circle cx="53" cy="29" r="3.3" fill="#f3ecd6" stroke="#6f998a" strokeWidth="1" />
    <path d="M43 26.6v2.4M53 26.6v2.4" stroke="#6f998a" strokeWidth="1" strokeLinecap="round" />
    <circle cx="57" cy="17.5" r="1.5" fill={playing ? '#f0a35e' : '#8fb5a5'} />
    {playing && <g className="radio-notes" fill="#8a6fa0" stroke="#8a6fa0" strokeWidth="1.5" strokeLinecap="round" pointerEvents="none">
      {[[10, 0], [26, -6], [42, 2]].map(([x, y], index) => <g key={x} transform={`translate(${x} ${y})`}><g className={`radio-note radio-note-${index + 1}`}>
        <ellipse cx="0" cy="0" rx="3" ry="2.2" stroke="none" /><path d="M2.6 0V-10l6 2" fill="none" />
      </g></g>)}
    </g>}
  </svg>
}

function CameraArt() {
  return <svg viewBox="0 0 60 132" aria-hidden="true" focusable="false">
    <ellipse cx="30" cy="130" rx="26" ry="2.6" fill="#6c6850" opacity=".14" />
    <g stroke="#7d6652" strokeWidth="3.2" strokeLinecap="round"><path d="M30 72 9 129M30 72 51 129" /><path d="M30 72 30 124" stroke="#9a8068" /></g>
    <g fill="#5e4c3d"><circle cx="9" cy="129" r="2.2" /><circle cx="51" cy="129" r="2.2" /><circle cx="30" cy="124" r="2" /></g>
    <rect x="28.4" y="52" width="3.2" height="22" rx="1.4" fill="#6d5a4a" /><rect x="29" y="64" width="2" height="6" fill="#c97b5a" />
    <rect x="19" y="46" width="22" height="7" rx="2.4" fill="#7d6a58" stroke="#5e4c3d" strokeWidth="1" />
    <path d="M7 27Q-1 35 3 50" fill="none" stroke="#a98c6d" strokeWidth="2.2" strokeLinecap="round" />
    <rect x="22" y="13" width="16" height="8" rx="2.4" fill="#f3ead6" stroke="#b5654c" strokeWidth="1.4" />
    <rect x="9" y="14" width="10" height="7" rx="1.8" fill="#fff4bd" stroke="#b5654c" strokeWidth="1.4" /><path d="M11.5 16.5h5" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="46" cy="17.5" r="3.4" fill="#ee8fab" stroke="#c76683" strokeWidth="1.2" />
    <rect x="6" y="20" width="48" height="28" rx="7" fill="#d9856b" stroke="#b5654c" strokeWidth="1.6" />
    <path d="M6 30v-3a7 7 0 0 1 7-7h34a7 7 0 0 1 7 7v3Z" fill="#f3ead6" stroke="#b5654c" strokeWidth="1.6" strokeLinejoin="round" />
    <circle cx="30" cy="37" r="11.5" fill="#4a4358" stroke="#2f2a3a" strokeWidth="1.6" /><circle cx="30" cy="37" r="8" fill="#6a6585" stroke="#3a3548" strokeWidth="1" /><circle cx="30" cy="37" r="4.2" fill="#8d89aa" />
    <circle cx="27" cy="33.6" r="2" fill="#fff" opacity=".85" /><circle cx="33" cy="40" r=".9" fill="#fff" opacity=".6" />
    <path d="M0 16C-26-2-19-26 0-10 19-26 26-2 0 16Z" transform="translate(46.5 40.5) scale(.17)" fill="#f7c6d3" stroke="#c76683" strokeWidth="6" strokeLinejoin="round" />
  </svg>
}

export function LivingItems({ playing, onRadio, onCamera }: {
  playing: boolean
  onRadio: () => void
  onCamera: () => void
}) {
  return <div className="shelf-stock" role="group" aria-label="Living room radio and camera">
    {/* The front of the toy basket, drawn over the bunny so it sits inside it. */}
    <svg className="stock-art" viewBox="0 0 1520 520" aria-hidden="true" focusable="false">
      <DiscoBall playing={playing} />
      <path d="M1450 370h64l-7 43h-50Z" fill="#cfac7e" stroke="#b08f5b" strokeWidth="1.5" /><rect x="1446" y="364" width="72" height="10" rx="5" fill="#dbbb8e" stroke="#b08f5b" strokeWidth="1.5" />
      <path d="M1454 384h56m-54 11h52m-14-21v39m-16-39v39m-16-39v39" stroke="#b99565" strokeWidth="2" />
    </svg>
    <button type="button" className="radio-button" data-playing={playing} aria-label="Radio" aria-pressed={playing} onClick={onRadio}><RadioArt playing={playing} /></button>
    <button type="button" className="camera-button" aria-haspopup="dialog" aria-label="Camera" onClick={onCamera}><CameraArt /></button>
  </div>
}
