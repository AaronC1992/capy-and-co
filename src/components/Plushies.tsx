import type { CSSProperties } from 'react'
import type { PlushieId } from '../game/home'
import type { Nails, Paw } from '../game/nails'
import { StyledPaws } from './NailArt'

// Every plush is drawn with its origin at the bottom centre, so wherever it sits is a single translate.
export const PLUSH_VIEW: Record<PlushieId, { x: number; y: number; width: number; height: number }> = {
  bear: { x: -32, y: -94, width: 64, height: 94 },
  bunny: { x: -27, y: -129, width: 54, height: 129 },
  'sleepy-capy': { x: -21, y: -50, width: 42, height: 50 },
}

function Bear() {
  return <>
    <ellipse cy="-26" rx="21" ry="26" fill="#c49e7c" stroke="#a9825f" strokeWidth="1.5" />
    <ellipse cy="-24" rx="12" ry="16" fill="#ecd3b1" />
    <ellipse cx="-24" cy="-30" rx="7.5" ry="13" fill="#b8926f" transform="rotate(24 -24 -30)" />
    <ellipse cx="24" cy="-30" rx="7.5" ry="13" fill="#b8926f" transform="rotate(-24 24 -30)" />
    <ellipse cx="-13" cy="-5" rx="9" ry="6" fill="#b28b6e" /><ellipse cx="13" cy="-5" rx="9" ry="6" fill="#b28b6e" />
    <ellipse cx="-13" cy="-4.5" rx="4.5" ry="3" fill="#ecd3b1" /><ellipse cx="13" cy="-4.5" rx="4.5" ry="3" fill="#ecd3b1" />
    <circle cx="-17" cy="-82" r="8" fill="#b28b6e" /><circle cx="17" cy="-82" r="8" fill="#b28b6e" />
    <circle cx="-17" cy="-82" r="4.2" fill="#e8c4a8" /><circle cx="17" cy="-82" r="4.2" fill="#e8c4a8" />
    <circle cy="-62" r="22" fill="#d6b18c" stroke="#b8926f" strokeWidth="1.5" />
    <ellipse cy="-55" rx="10.5" ry="8" fill="#ecd3b1" /><ellipse cy="-58" rx="3.8" ry="2.7" fill="#7d6350" />
    <circle cx="-8.5" cy="-67" r="2.5" fill="#6f5848" /><circle cx="8.5" cy="-67" r="2.5" fill="#6f5848" />
    <path d="M-3.5-52q3.5 3.5 7 0" fill="none" stroke="#7d6350" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M0-40L-11-47V-33ZM0-40L11-47V-33Z" fill="#dc9b9d" stroke="#c88a90" strokeWidth="1" strokeLinejoin="round" /><circle cy="-40" r="3" fill="#c88a90" />
  </>
}

function Bunny() {
  return <>
    <ellipse cx="-9" cy="-104" rx="7.5" ry="23" fill="#f3e6e8" stroke="#dcc7cb" strokeWidth="1.3" transform="rotate(-7 -9 -104)" />
    <ellipse cx="9" cy="-104" rx="7.5" ry="23" fill="#f3e6e8" stroke="#dcc7cb" strokeWidth="1.3" transform="rotate(7 9 -104)" />
    <ellipse cx="-9" cy="-103" rx="3.4" ry="16" fill="#f2c4cc" transform="rotate(-7 -9 -103)" /><ellipse cx="9" cy="-103" rx="3.4" ry="16" fill="#f2c4cc" transform="rotate(7 9 -103)" />
    <ellipse cy="-24" rx="18" ry="24" fill="#f9eef0" stroke="#e3d0d3" strokeWidth="1.3" />
    <ellipse cy="-21" rx="9" ry="13" fill="#fffafa" />
    <ellipse cx="-20" cy="-28" rx="6" ry="12" fill="#f3e6e8" stroke="#e3d0d3" strokeWidth="1" transform="rotate(18 -20 -28)" />
    <ellipse cx="20" cy="-28" rx="6" ry="12" fill="#f3e6e8" stroke="#e3d0d3" strokeWidth="1" transform="rotate(-18 20 -28)" />
    <ellipse cx="-11" cy="-5" rx="9" ry="6" fill="#f3e6e8" stroke="#e3d0d3" strokeWidth="1" /><ellipse cx="11" cy="-5" rx="9" ry="6" fill="#f3e6e8" stroke="#e3d0d3" strokeWidth="1" />
    <ellipse cx="-11" cy="-4.5" rx="4.5" ry="3" fill="#f2c4cc" /><ellipse cx="11" cy="-4.5" rx="4.5" ry="3" fill="#f2c4cc" />
    <circle cy="-58" r="19" fill="#f9eef0" stroke="#e3d0d3" strokeWidth="1.3" />
    <circle cx="-12" cy="-53" r="4" fill="#f2c4cc" opacity=".65" /><circle cx="12" cy="-53" r="4" fill="#f2c4cc" opacity=".65" />
    <circle cx="-7.5" cy="-60" r="2.3" fill="#6f5848" /><circle cx="7.5" cy="-60" r="2.3" fill="#6f5848" />
    <ellipse cy="-55" rx="2.4" ry="1.8" fill="#dc9b9d" /><path d="M0-53v2.5m-3.5 0q3.5 3 7 0" fill="none" stroke="#a98a85" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M0-39L-10-45V-33ZM0-39L10-45V-33Z" fill="#a9c2d6" stroke="#8aa6bd" strokeWidth="1" strokeLinejoin="round" /><circle cy="-39" r="2.8" fill="#8aa6bd" />
  </>
}

function SleepyCapy() {
  return <g transform="translate(0 -33)">
    <ellipse cy="15" rx="16" ry="17" fill="#c49e7c" />
    <ellipse cx="-13" cy="15" rx="5" ry="7" fill="#b28b6e" /><ellipse cx="13" cy="15" rx="5" ry="7" fill="#b28b6e" />
    <ellipse cx="-8" cy="28" rx="6" ry="4" fill="#ae8768" /><ellipse cx="8" cy="28" rx="6" ry="4" fill="#ae8768" />
    <circle cx="-11" cy="-10" r="5" fill="#b28b6e" /><circle cx="11" cy="-10" r="5" fill="#b28b6e" />
    <ellipse cy="1" rx="18" ry="15" fill="#d8b48e" /><ellipse cy="7" rx="11" ry="6" fill="#e5c7a1" />
    <path d="M-12 0q3 3 6 0m11 0q3 3 6 0" fill="none" stroke="#866955" strokeWidth="1.8" strokeLinecap="round" /><ellipse cy="5" rx="3" ry="2" fill="#92735b" />
  </g>
}

export function PlushArt({ plush }: { plush: PlushieId }) {
  switch (plush) {
    case 'bear': return <Bear />
    case 'bunny': return <Bunny />
    case 'sleepy-capy': return <SleepyCapy />
  }
}

// The plush on its own, as a button's picture or the copy carried in the player's hand.
export function PlushIcon({ plush }: { plush: PlushieId }) {
  const { x, y, width, height } = PLUSH_VIEW[plush]
  return <svg viewBox={`${x} ${y} ${width} ${height}`} aria-hidden="true" focusable="false"><PlushArt plush={plush} /></svg>
}

// A held plush hangs from one of the friend's front paws in the 500 x 520 capybara picture. `grip` is the spot on the
// plush (from its bottom centre) that the paw covers, so the plush's arm is in the paw's hand. A hug pulls the plush in
// against the chest (`CHEST`), then up to the face by `rise`, and finally lets it back out to the paw.
const HELD: Record<PlushieId, { scale: number; grip: { x: number; y: number }; rise: number; lean: number }> = {
  bear: { scale: 1.15, grip: { x: -24, y: -30 }, rise: 30, lean: -12 },
  bunny: { scale: .9, grip: { x: -20, y: -32 }, rise: 16, lean: -18 },
  'sleepy-capy': { scale: 1.75, grip: { x: -13, y: -18 }, rise: 55, lean: -10 },
}
export const HELD_PAW: Paw = 'Right fingers'
const PAW_CENTER = { x: 344, y: 424 }
const CHEST = { x: 250, y: 470 }

// Where the plush's bottom centre rests, so the paw is on its grip.
export function heldSpot(plush: PlushieId) {
  const { scale, grip } = HELD[plush]
  return { x: PAW_CENTER.x - grip.x * scale, y: PAW_CENTER.y - grip.y * scale }
}

const HEART = 'M0 4C-10-4-7-12 0-7 7-12 10-4 0 4Z'

// The plush a friend is holding, and the paw that holds it (the friend's own, painted nails and all). The plush sways
// gently from the paw. While `hugBeat` is set it is pulled in, squeezed, lifted up to the friend's face for a kiss and
// let back down to the paw. Each new beat restarts the hug from the top.
export function HeldPlush({ plush, fur, light, nails, hugBeat }: { plush: PlushieId; fur: string; light: string; nails: Nails; hugBeat?: number }) {
  const { scale, grip, rise, lean } = HELD[plush]
  const spot = heldSpot(plush)
  const hugging = hugBeat !== undefined
  const hugX = (CHEST.x - spot.x) / scale, hugY = (CHEST.y - spot.y) / scale
  const style = hugging
    ? { '--hug-x': `${hugX}px`, '--hug-y': `${hugY}px`, '--rise-x': `${hugX}px`, '--rise-y': `${hugY - rise}px`, '--lean': `${lean}deg` }
    : { '--grip-x': `${grip.x}px`, '--grip-y': `${grip.y}px` }
  return <g pointerEvents="none" aria-hidden="true">
    <g transform={`translate(${spot.x} ${spot.y}) scale(${scale})`}>
      <g key={hugging ? hugBeat : 'rest'} className={hugging ? `plush-hug plush-hug-${hugBeat % 2}` : 'plush-rest'} style={style as CSSProperties}>
        <g className="held-plush-art">
          <PlushArt plush={plush} />
          {hugging && <path className="kiss-mark" d={HEART} transform="translate(12 -58) scale(.7)" fill="#e5647d" />}
        </g>
        {/* The paw is drawn in picture coordinates, so undo the plush's own placement around it. */}
        <g transform={`scale(${1 / scale}) translate(${-spot.x} ${-spot.y})`}>
          <StyledPaws nails={nails} fur={fur} light={light} only={HELD_PAW} />
        </g>
      </g>
    </g>
    {hugging && <g key={`hearts-${hugBeat}`} className="kiss-hearts" fill="#ee7f95">
      <path className="kiss-heart kiss-heart-1" d={HEART} transform="translate(238 338) scale(1.4)" />
      <path className="kiss-heart kiss-heart-2" d={HEART} transform="translate(268 330) scale(1.1)" />
      <path className="kiss-heart kiss-heart-3" d={HEART} transform="translate(254 346) scale(.9)" />
    </g>}
  </g>
}
