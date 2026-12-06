import type { ReactElement } from 'react'
import { CLIP_LABELS, WearableIcon } from './Accessories'
import { HAIR_TIES, HAIRSTYLE_LABELS, HAIRSTYLES } from '../game/hairstyles'
import type { HairTie, Hairstyle } from '../game/hairstyles'

const FUR = '#c9a27c'
const HAIR = '#eb9c95'
const LINE = '#8a6a55'
const TIE = '#8fb7c9'

// A little head wearing each style, for the updo buttons.
function Head() {
  return <>
    <circle cx="24" cy="29" r="12.5" fill={FUR} stroke={LINE} strokeWidth="1.6" />
    <circle cx="20" cy="28" r="1.2" fill={LINE} /><circle cx="28" cy="28" r="1.2" fill={LINE} />
  </>
}

function Tie({ x, y }: { x: number; y: number }) {
  return <ellipse cx={x} cy={y} rx="3.6" ry="2.4" fill={TIE} stroke={LINE} strokeWidth="1.2" />
}

function Cap() {
  return <path d="M11.5 29q0-14 12.5-14t12.5 14q-12.5-6-25 0Z" fill={HAIR} stroke={LINE} strokeWidth="1.6" strokeLinejoin="round" />
}

const STYLE_ART: Record<Hairstyle | 'down', () => ReactElement> = {
  ponytail: () => <>
    <path d="M24 14q4-8 12-6-3 3-4 8" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" />
    <path d="M32 12q10 8 6 30" fill="none" stroke={HAIR} strokeWidth="6" strokeLinecap="round" />
    <path d="M32 12q10 8 6 30" fill="none" stroke={LINE} strokeWidth="1.4" strokeLinecap="round" strokeDasharray="0 7" />
    <Head /><Cap /><Tie x={26} y={14} />
  </>,
  'side-pony': () => <>
    <path d="M36 24q8 6 4 22" fill="none" stroke={HAIR} strokeWidth="6" strokeLinecap="round" />
    <Head /><Cap /><path d="M14 22q14-3 24 1" fill="none" stroke={LINE} strokeWidth="1" strokeOpacity=".5" /><Tie x={36} y={23} />
  </>,
  pigtails: () => <>
    <path d="M12 24q-6 8-2 22M36 24q6 8 2 22" fill="none" stroke={HAIR} strokeWidth="6" strokeLinecap="round" />
    <Head /><Cap /><path d="M24 16v6" stroke={LINE} strokeWidth="1" strokeOpacity=".5" /><Tie x={12} y={23} /><Tie x={36} y={23} />
  </>,
  bunches: () => <>
    <path d="M11 34q-4 6 0 12M37 34q4 6 0 12" fill="none" stroke={HAIR} strokeWidth="6" strokeLinecap="round" />
    <Head /><Cap /><path d="M12 29v6M36 29v6" stroke={HAIR} strokeWidth="5" strokeLinecap="round" /><Tie x={11} y={34} /><Tie x={37} y={34} />
  </>,
  bun: () => <>
    <circle cx="24" cy="9" r="7" fill={HAIR} stroke={LINE} strokeWidth="1.6" />
    <path d="M20 9q4-4 8 0M21 12q3-3 6 0" fill="none" stroke={LINE} strokeWidth="1" strokeOpacity=".5" />
    <Head /><Cap /><Tie x={24} y={16} />
  </>,
  'space-buns': () => <>
    <circle cx="11" cy="14" r="6" fill={HAIR} stroke={LINE} strokeWidth="1.6" /><circle cx="37" cy="14" r="6" fill={HAIR} stroke={LINE} strokeWidth="1.6" />
    <path d="M8 14q3-3 6 0M34 14q3-3 6 0" fill="none" stroke={LINE} strokeWidth="1" strokeOpacity=".5" />
    <Head /><Cap /><Tie x={14} y={19} /><Tie x={34} y={19} />
  </>,
  'half-up': () => <>
    <path d="M12 26q-4 6-2 16M36 26q4 6 2 16" fill="none" stroke={HAIR} strokeWidth="6" strokeLinecap="round" />
    <circle cx="24" cy="11" r="5" fill={HAIR} stroke={LINE} strokeWidth="1.6" />
    <Head /><Cap /><Tie x={24} y={16} />
  </>,
  braid: () => <>
    <path d="M32 12q10 8 6 32" fill="none" stroke={HAIR} strokeWidth="7" strokeLinecap="round" />
    <path d="M34 16l4 3-3 4 4 3-3 4 4 3-3 4" fill="none" stroke={LINE} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    <Head /><Cap /><Tie x={26} y={14} /><Tie x={38} y={42} />
  </>,
  loose: () => <>
    <path d="M12 24q-4 10 0 22M36 24q4 10 0 22M17 20q-2 12 0 22M31 20q2 12 0 22" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" />
    <Head /><Cap />
  </>,
  'low-pony': () => <>
    <path d="M34 34q10 4 6 14" fill="none" stroke={HAIR} strokeWidth="6" strokeLinecap="round" />
    <Head /><Cap /><path d="M36 26q4 4 1 8" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" /><Tie x={35} y={34} />
  </>,
  'bubble-pony': () => <>
    <path d="M24 14q4-8 12-6-3 3-4 8" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" />
    <path d="M32 12q10 8 6 32" fill="none" stroke={HAIR} strokeWidth="4" strokeLinecap="round" />
    <ellipse cx="37" cy="22" rx="4.5" ry="5" fill={HAIR} /><ellipse cx="38.5" cy="34" rx="4.5" ry="5" fill={HAIR} />
    <Head /><Cap /><Tie x={26} y={14} /><Tie x={38} y={28} /><Tie x={38} y={40} />
  </>,
  'pigtail-braids': () => <>
    <path d="M12 24q-6 8-2 22M36 24q6 8 2 22" fill="none" stroke={HAIR} strokeWidth="6" strokeLinecap="round" />
    <path d="M10 28l3 3-3 3 3 3-3 3M38 28l-3 3 3 3-3 3 3 3" fill="none" stroke={LINE} strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
    <Head /><Cap /><Tie x={12} y={23} /><Tie x={36} y={23} /><Tie x={10} y={44} /><Tie x={38} y={44} />
  </>,
  'crown-braid': () => <>
    <Head /><Cap />
    <path d="M10 26q0-16 14-16t14 16" fill="none" stroke={HAIR} strokeWidth="6" strokeLinecap="round" />
    <path d="M13 22l3 1-1 3 4-1-1 3 4 0 0 3 4-1 0 3 4-1-1 3 3 0" fill="none" stroke={LINE} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M38 26q4 6 2 16" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" /><Tie x={37} y={27} />
  </>,
  mohawk: () => <>
    <path d="M24 17V2" stroke={HAIR} strokeWidth="9" strokeLinecap="round" />
    <path d="M24 16 20 4M24 16l4-12" fill="none" stroke={LINE} strokeWidth="1" strokeOpacity=".5" />
    <Head /><Cap />
  </>,
  down: () => <>
    <path d="M14 20 10 8M19 17l-2-12M24 16V3M29 17l2-12M34 20l4-12" fill="none" stroke={HAIR} strokeWidth="5" strokeLinecap="round" />
    <Head /><Cap />
  </>,
}

export function HairstyleIcon({ style }: { style: Hairstyle | 'down' }) {
  const Art = STYLE_ART[style]
  return <svg className="wearable-icon updo-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><Art /></svg>
}

interface Props {
  tie: HairTie | null
  onTie: (tie: HairTie | null) => void
  onStyle: (style: Hairstyle) => void
  onLetDown: () => void
}

export function UpdoPanel({ tie, onTie, onStyle, onLetDown }: Props) {
  return <section className="updo-panel" aria-label="Updos">
    <h3 className="accessory-heading">Updos</h3>
    <p className="updo-note">Pick a hair tie, then tap a style. Changing the tie swaps the ones already in; No tie takes them out. Brush, curl and color it after; Shake it out springs the hair back the way it grows.</p>
    <div className="tie-row" role="group" aria-label="Hair tie">{HAIR_TIES.map((kind) =>
      <button key={kind} className={`tie-button ${tie === kind ? 'selected' : ''}`} aria-pressed={tie === kind} aria-label={CLIP_LABELS[kind]} title={CLIP_LABELS[kind]} onClick={() => onTie(kind)}>
        <WearableIcon slot="clip" item={kind} />
      </button>,
    )}
      <button className={`tie-button ${tie === null ? 'selected' : ''}`} aria-pressed={tie === null} aria-label="No tie" title="No tie" onClick={() => onTie(null)}>
        <svg className="wearable-icon" viewBox="-30 -30 60 60" aria-hidden="true" focusable="false">
          <ellipse rx="20" ry="11" fill="none" stroke="#c9c4b4" strokeWidth="5" strokeDasharray="6 5" />
          <path d="M-14 14 14-14" stroke="#b7657c" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
    <div className="wear-grid updo-grid" role="group" aria-label="Hairstyles">
      {HAIRSTYLES.map((style) => <button key={style} className="tool-button" onClick={() => onStyle(style)}>
        <HairstyleIcon style={style} /><span className="tool-label">{HAIRSTYLE_LABELS[style]}</span>
      </button>)}
      <button className="tool-button" onClick={onLetDown}><HairstyleIcon style="down" /><span className="tool-label">Shake it out</span></button>
    </div>
  </section>
}
