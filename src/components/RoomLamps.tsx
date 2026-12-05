import type { ReactNode } from 'react'
import { ROOM_LAMPS } from '../game/home'
import type { LampId, RoomId } from '../game/home'

interface Lamp {
  label: string
  // The button and its SVG share the fixture's bounds in the room panorama. Only the glow spills outside.
  box: [left: number, top: number, width: number, height: number]
  glow: [x: number, y: number, rx: number, ry: number]
  art: (on: boolean) => ReactNode
}

const LAMPS: Record<LampId, Lamp> = {
  floor: {
    label: 'Floor lamp', box: [282, 140, 88, 278], glow: [326, 204, 104, 86],
    art: on => <>
      <ellipse cx="326" cy="413" rx="26" ry="5" fill="#8f735f" opacity=".3" />
      <ellipse cx="326" cy="410" rx="20" ry="4.5" fill="#8f735f" /><path d="M326 410V190" stroke="#8f735f" strokeWidth="6" strokeLinecap="round" />
      <path d="M298 148h56l14 44h-84Z" fill={on ? '#f5dfb0' : '#b5a89b'} stroke="#b49d79" strokeWidth="2" strokeLinejoin="round" />
      <path d="M312 150l-6 40m28-40 6 40" stroke={on ? '#e5c98f' : '#a2988d'} strokeWidth="2" /><path d="M284 191q42 10 84 0" fill="none" stroke={on ? '#e2bb79' : '#998a7f'} strokeWidth="3" />
      <circle cx="326" cy="144" r="3.5" fill="#b08f6b" />
    </>,
  },
  'side-table': {
    label: 'Table lamp', box: [1109, 244, 55, 79], glow: [1134, 286, 78, 66],
    art: on => <>
      <path d="M1124 322q-12-16 0-28h22q12 12 0 28Z" fill="#a9bd9b" stroke="#8fa481" strokeWidth="1.5" /><rect x="1130" y="286" width="10" height="9" fill="#8f735f" />
      <path d="M1110 284l12-38h28l12 38Z" fill={on ? '#f5dfb0' : '#b5a89b'} stroke="#b49d79" strokeWidth="2" strokeLinejoin="round" /><path d="M1128 248l-6 36m26-36 6 36" stroke={on ? '#e5c98f' : '#a2988d'} strokeWidth="2" />
    </>,
  },
  vanity: {
    label: 'Bathroom mirror lamp', box: [904, 116, 36, 50], glow: [922, 134, 55, 54],
    art: on => <g transform="translate(922 146)">
      <circle cy="10" r="9" fill="#b49670" /><path d="M0 10v-15" stroke="#c4a172" strokeWidth="5" />
      <circle cy="-13" r="13" fill={on ? '#fff3cf' : '#aaa9a3'} stroke="#bca883" strokeWidth="2" /><path d="M-5-1H5" stroke="#b99871" strokeWidth="3" />
    </g>,
  },
  bedside: {
    label: 'Bedside lamp', box: [916, 239, 56, 67], glow: [943, 254, 75, 76],
    art: on => <>
      <path d="M938 303q-13-11-3-22l5-8h7l5 8q10 12-3 22Z" fill="#9daea1" /><rect x="930" y="301" width="26" height="5" rx="2" fill="#a58d73" />
      <path d="M918 271l10-30h31l11 30q-26 8-52 0Z" fill={on ? '#f3d9aa' : '#b3a2ac'} stroke="#b6a08b" strokeWidth="1.5" /><path d="m932 246-5 20m28-20 6 20" stroke={on ? '#dfc59e' : '#998d95'} strokeWidth="2" />
    </>,
  },
  pendant: {
    label: 'Kitchen pendant lamp', box: [705, 0, 70, 68], glow: [740, 75, 84, 63],
    art: on => <>
      <path d="M740 0v35" stroke="#9e8a70" strokeWidth="3" /><rect x="734" y="31" width="12" height="11" rx="4" fill="#b39165" />
      <path d="M708 62q6-23 32-23t32 23Z" fill={on ? '#cf8a70' : '#a57e70'} /><ellipse cx="740" cy="62" rx="33" ry="5" fill={on ? '#f7d8a2' : '#91847c'} />
    </>,
  },
}

export function RoomLamps({ room, off = [], onToggle }: { room: RoomId; off?: LampId[]; onToggle: (id: LampId) => void }) {
  return <>{ROOM_LAMPS[room].map(id => {
    const { label, box, glow: [cx, cy, rx, ry], art } = LAMPS[id]
    const [x, y, w, h] = box, on = !off.includes(id)
    return <button key={id} type="button" className="wardrobe-door lamp-switch" aria-label={label} aria-pressed={on} onClick={() => onToggle(id)}
      style={{ left: `${x / 1520 * 100}%`, top: `${y / 520 * 100}%`, width: `${w / 1520 * 100}%`, height: `${h / 520 * 100}%` }}>
      <svg viewBox={box.join(' ')} aria-hidden="true" focusable="false">
        {on && <>
          <defs><radialGradient id={`lamp-light-${id}`}><stop stopColor="#fff1b8" stopOpacity=".9" /><stop offset="1" stopColor="#fff1b8" stopOpacity="0" /></radialGradient></defs>
          <ellipse className="room-lamp-glow" cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#lamp-light-${id})`} opacity=".72" />
        </>}
        {art(on)}
      </svg>
    </button>
  })}</>
}
