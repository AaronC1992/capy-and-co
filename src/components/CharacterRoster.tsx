import { CHARACTERS } from '../game/model'
import type { CharacterId, Looks } from '../game/model'
import type { ResidentRooms, RoomId } from '../game/home'
import { Capybara } from './Capybara'
import { ROOM_LABELS } from './HouseholdHome'

export function CharacterRoster({ active, locations, room, looks, onChoose, onRemove }: {
  active: CharacterId | null
  locations: ResidentRooms
  room: RoomId
  looks: Looks
  onChoose: (id: CharacterId) => void
  onRemove: (id: CharacterId) => void
}) {
  return <ul className="house-roster">
    {CHARACTERS.map(({ id, name, backdrop }) => {
      const location = locations[id]
      const here = location === room
      const action = here ? 'Select' : 'Bring here'
      return <li key={id}>
        <button type="button" className="roster-friend" aria-pressed={id === active} aria-describedby={`roster-location-${id}`}
          aria-label={here ? `Select ${name}` : `Bring ${name} here`} onClick={() => onChoose(id)}>
          <span className="roster-portrait" style={{ background: backdrop }}><Capybara look={looks[id]} graphics="low" aria-hidden="true" /></span>
          <span><strong>{name}</strong><small id={`roster-location-${id}`}>{location ? ROOM_LABELS[location] : 'Not in a room'}</small></span>
          <span className="roster-action">{id === active ? 'Selected' : action}</span>
        </button>
        {here && <button type="button" className="text-button roster-remove" aria-label={`Remove ${name} from this room`} onClick={() => onRemove(id)}>Remove</button>}
      </li>
    })}
  </ul>
}
