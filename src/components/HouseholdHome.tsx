import { ROOMS, SNACK_LABELS } from '../game/home'
import type { HomeState, RoomId } from '../game/home'
import { CHARACTERS } from '../game/model'
import type { CharacterId } from '../game/model'

export const ROOM_LABELS: Record<RoomId, string> = {
  'living-room': 'Living room',
  bathroom: 'Bathroom',
  bedroom: 'Bedroom',
  kitchen: 'Kitchen',
}

export function RoomNavigation({ room, onRoom }: { room: RoomId; onRoom: (room: RoomId) => void }) {
  return <nav className="room-navigation" aria-label="Rooms in the house">
    {ROOMS.map((item) => <button
      type="button"
      key={item}
      className="room-button"
      aria-current={room === item ? 'page' : undefined}
      aria-pressed={room === item}
      onClick={() => onRoom(item)}
    >
      <span className="room-button-icon" aria-hidden="true">{item === 'living-room' ? '🛋️' : item === 'bathroom' ? '🛁' : item === 'bedroom' ? '🛏️' : '🍽️'}</span>
      <span>{ROOM_LABELS[item]}</span>
    </button>)}
  </nav>
}

export function ActivityStatus({ home, resident, rinseMessage }: {
  home: HomeState
  resident: CharacterId
  rinseMessage?: string
}) {
  const activeCharacter = home.activity?.kind === 'feed' || home.activity?.kind === 'nap' || home.activity?.resident === resident
    ? CHARACTERS.find(character => character.id === home.activity?.resident)?.name : null
  const messages = activeCharacter && home.activity ? {
    toy: home.sleepers?.includes(home.activity.resident) ? `${activeCharacter} is snuggling the plushie.` : `${activeCharacter} is hugging the plushie!`,
    music: home.musicPlaying ? 'The radio is playing. Everyone is dancing!' : 'The radio is off.',
    dance: `${activeCharacter} is dancing to the music!`,
    bath: null,
    nap: home.sleepers?.includes(home.activity.resident) ? `${activeCharacter} is tucked in for a nap.` : `${activeCharacter} had a cozy nap.`,
    story: null,
    prepare: null,
    feed: home.activity.snack && `${activeCharacter} enjoyed ${SNACK_LABELS[home.activity.snack]}!`,
  }[home.activity.kind] : null
  return <p className="activity-status" role="status">{rinseMessage ?? messages}</p>
}
