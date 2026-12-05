import { CHARACTERS } from './model'
import type { CharacterId, Spot } from './model'

export const ROOMS = ['living-room', 'bathroom', 'bedroom', 'kitchen'] as const
export type RoomId = typeof ROOMS[number]
export const ROOM_LAMPS = { 'living-room': ['floor', 'side-table'], bathroom: ['vanity'], bedroom: ['bedside'], kitchen: ['pendant'] } as const satisfies Record<RoomId, readonly string[]>
export type LampId = (typeof ROOM_LAMPS)[RoomId][number]
export type BedSide = 'left' | 'right'
export type ResidentRooms = Record<CharacterId, RoomId | null>

export function residentsInRoom(locations: ResidentRooms, room: RoomId): CharacterId[] {
  return CHARACTERS.filter(friend => locations[friend.id] === room).map(friend => friend.id)
}

export const FOODS = ['apple-slices', 'berry-bowl', 'oat-bites', 'watermelon', 'carrot-sticks', 'cucumber-rounds'] as const
export const DRINKS = ['water', 'apple-juice', 'strawberry-smoothie'] as const
export const SNACKS = [...FOODS, ...DRINKS] as const
export type Snack = typeof SNACKS[number]
export type Drink = typeof DRINKS[number]
export const SNACK_LABELS: Record<Snack, string> = {
  'apple-slices': 'Apple slices', 'berry-bowl': 'Berry bowl', 'oat-bites': 'Oat bites',
  watermelon: 'Watermelon wedge', 'carrot-sticks': 'Carrot sticks', 'cucumber-rounds': 'Cucumber rounds',
  water: 'Cool water', 'apple-juice': 'Apple juice', 'strawberry-smoothie': 'Strawberry smoothie',
}

export function isDrink(snack: Snack): snack is Drink {
  return DRINKS.some(drink => drink === snack)
}

export interface ResidentNeeds {
  tummy: number
  clean: number
  rested: number
  joy: number
}

export const ROOM_PLUSHIES = { 'living-room': ['bear', 'bunny'], bedroom: ['sleepy-capy'], bathroom: [], kitchen: [] } as const satisfies Record<RoomId, readonly string[]>
export type PlushieId = (typeof ROOM_PLUSHIES)[RoomId][number]
const PLUSHIES = Object.values(ROOM_PLUSHIES).flat()
export const PLUSHIE_LABELS: Record<PlushieId, string> = { bear: 'Teddy bear plushie', bunny: 'Bunny plushie', 'sleepy-capy': 'Sleepy capybara plushie' }
// Each unheld plushie rests in its own room.
export type Plushies = Partial<Record<PlushieId, CharacterId>>

export interface HomeState {
  room: RoomId
  positions?: Partial<Record<CharacterId, Spot>>
  // Left and right pillows, then the center if both pillows are taken. Empty slots keep other heads in place.
  sleepers?: (CharacterId | null)[]
  plushies?: Plushies
  lampsOff?: LampId[]
  musicPlaying: boolean
  snack: Snack | null
  activity: { kind: HomeActivity; resident: CharacterId; snack?: Snack } | null
}

// Fractions of the available travel, not pixels: 1 puts the far edge of the resident's body and name tag at the room
// edge.
export function roomPosition(left: number, top: number, room: { width: number; height: number }, resident: { width: number; height: number }): Spot {
  const fraction = (offset: number, travel: number) => travel > 0 ? Math.max(0, Math.min(1, offset / travel)) : 0.5
  return { x: fraction(left, room.width - resident.width), y: fraction(top, room.height - resident.height) }
}

// Friends start near the middle of the panorama.
export const DEFAULT_POSITIONS: Record<CharacterId, Spot> = {
  mochi: { x: 0.5, y: 0.88 }, biscuit: { x: 0.35, y: 0.3 }, cocoa: { x: 0.65, y: 0.3 },
  matcha: { x: 0.21, y: 0.76 }, truffle: { x: 0.79, y: 0.76 },
}

// Rooms used to be half as wide. The old room is now the middle half of the new one, so a friend saved there stays
// beside the same furniture.
export function widenPositions(positions: HomeState['positions']): HomeState['positions'] {
  if (!positions) return positions
  return Object.fromEntries(Object.entries(positions).map(([id, spot]) => [id, { x: 0.25 + spot.x / 2, y: spot.y }]))
}

export type HomeActivity = 'toy' | 'music' | 'dance' | 'bath' | 'nap' | 'story' | 'prepare' | 'feed'

export const ORIGINAL_RESIDENTS = ['mochi', 'biscuit', 'cocoa'] as const satisfies readonly CharacterId[]
interface LegacyHomeState {
  room: RoomId
  musicPlaying: boolean
  snack: Snack | null
  needs: Record<typeof ORIGINAL_RESIDENTS[number], ResidentNeeds>
}

export type HomeAction =
  | { type: 'room'; room: RoomId }
  | { type: 'music' }
  | { type: 'lamp'; lamp: LampId }
  | { type: 'hold'; plushie: PlushieId }
  | { type: 'release'; plushie: PlushieId }
  | { type: 'move'; position: Spot; bedSide: BedSide | null }
  | { type: 'feed'; snack: Snack }

const MAX_NEED = 5

export function freshHome(): HomeState {
  return {
    room: 'living-room',
    musicPlaying: false,
    snack: null,
    activity: null,
  }
}

export function isRoom(value: unknown): value is RoomId {
  return ROOMS.some((room) => room === value)
}

export function isSnack(value: unknown): value is Snack {
  return SNACKS.some((snack) => snack === value)
}

export function isHomeState(value: unknown): value is HomeState {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const home = value as Record<string, unknown>
  if (Object.keys(home).some((key) => !['room', 'musicPlaying', 'snack', 'activity', 'positions', 'sleepers', 'plushies', 'lampsOff'].includes(key))) return false
  if (home.lampsOff !== undefined && (!Array.isArray(home.lampsOff)
    || !home.lampsOff.every(id => ROOMS.some(room => ROOM_LAMPS[room].some(lamp => lamp === id)))
    || new Set(home.lampsOff).size !== home.lampsOff.length)) return false
  if (home.plushies !== undefined) {
    if (!home.plushies || typeof home.plushies !== 'object' || Array.isArray(home.plushies)) return false
    const holders = Object.values(home.plushies)
    if (!Object.keys(home.plushies).every(id => PLUSHIES.some(plushie => plushie === id))
      || !holders.every(id => CHARACTERS.some(friend => friend.id === id))
      || new Set(holders).size !== holders.length) return false
  }
  if (home.sleepers !== undefined) {
    if (!Array.isArray(home.sleepers) || home.sleepers.length > 3) return false
    const occupied = home.sleepers.filter(id => id !== null)
    if (new Set(occupied).size !== occupied.length || !occupied.every(id => CHARACTERS.some(friend => friend.id === id))) return false
  }
  if (home.positions !== undefined) {
    if (!home.positions || typeof home.positions !== 'object' || Array.isArray(home.positions)) return false
    const fraction = (n: unknown) => typeof n === 'number' && n >= 0 && n <= 1
    if (!Object.entries(home.positions).every(([id, spot]: [string, unknown]) =>
      CHARACTERS.some(friend => friend.id === id) && !!spot && typeof spot === 'object'
      && 'x' in spot && fraction(spot.x) && 'y' in spot && fraction(spot.y))) return false
  }
  if (!isRoom(home.room) || typeof home.musicPlaying !== 'boolean'
    || (home.snack !== null && !isSnack(home.snack))
    || (home.activity !== null && !isHomeActivity(home.activity))) return false
  return true
}

function isHomeActivity(value: unknown): value is HomeState['activity'] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const activity = value as Record<string, unknown>
  return ['toy', 'music', 'dance', 'bath', 'nap', 'story', 'prepare', 'feed'].includes(activity.kind as string)
    && CHARACTERS.some(({ id }) => id === activity.resident)
    && (activity.snack === undefined || isSnack(activity.snack))
    && (activity.kind !== 'feed' || isSnack(activity.snack))
}

export function isLegacyHomeState(value: unknown): value is LegacyHomeState {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const home = value as Record<string, unknown>
  if (Object.keys(home).some((key) => !['room', 'musicPlaying', 'snack', 'needs'].includes(key))) return false
  if (!isRoom(home.room) || typeof home.musicPlaying !== 'boolean'
    || (home.snack !== null && !isSnack(home.snack))
    || typeof home.needs !== 'object' || home.needs === null || Array.isArray(home.needs)) return false
  const needs = home.needs as Record<string, unknown>
  return ORIGINAL_RESIDENTS.every(id => {
    const resident = needs[id]
    if (typeof resident !== 'object' || resident === null || Array.isArray(resident)) return false
    const values = resident as Record<string, unknown>
    return ['tummy', 'clean', 'rested', 'joy'].every((key) => Number.isInteger(values[key]) && (values[key] as number) >= 0 && (values[key] as number) <= MAX_NEED)
  })
}

export function wakeResident(home: HomeState, resident: CharacterId): HomeState {
  if (!home.sleepers?.includes(resident)) return home
  return { ...home, sleepers: home.sleepers.map(id => id === resident ? null : id),
    activity: home.activity?.kind === 'nap' && home.activity.resident === resident ? null : home.activity }
}

export function plushieHeldBy(home: HomeState, resident: CharacterId): PlushieId | null {
  return PLUSHIES.find(plushie => home.plushies?.[plushie] === resident) ?? null
}

// Sends whatever the resident holds back to its spot when they move rooms or leave the house.
export function releasePlushies(home: HomeState, resident: CharacterId): HomeState {
  if (!plushieHeldBy(home, resident)) return home
  const plushies = Object.fromEntries(Object.entries(home.plushies ?? {}).filter(([, holder]) => holder !== resident))
  return { ...home, plushies,
    activity: home.activity?.kind === 'toy' && home.activity.resident === resident ? null : home.activity }
}

export function homeReducer(home: HomeState, action: HomeAction, resident: CharacterId | null): HomeState {
  if (action.type === 'room') return home.room === action.room ? home : { ...home, room: action.room, musicPlaying: action.room === 'living-room' && home.musicPlaying, activity: null }
  if (action.type === 'lamp') {
    if (!ROOM_LAMPS[home.room].some(id => id === action.lamp)) return home
    const off = home.lampsOff ?? []
    return { ...home, lampsOff: off.includes(action.lamp) ? off.filter(id => id !== action.lamp) : [...off, action.lamp] }
  }
  // The radio is a piece of furniture: anyone, or an empty room, can switch it.
  if (action.type === 'music') return home.room === 'living-room'
    ? { ...home, musicPlaying: !home.musicPlaying, activity: resident ? { kind: 'music', resident } : null }
    : home
  if (action.type === 'release') {
    const holder = home.plushies?.[action.plushie]
    return holder ? releasePlushies(home, holder) : home
  }
  if (resident === null) return home

  switch (action.type) {
    case 'hold': {
      if (!ROOM_PLUSHIES[home.room].some(id => id === action.plushie) || home.plushies?.[action.plushie] === resident) return home
      // One plushie per friend: they swap, and the one they were holding goes back to its spot.
      const plushies: Plushies = { ...releasePlushies(home, resident).plushies, [action.plushie]: resident }
      return { ...home, plushies, activity: { kind: 'toy', resident } }
    }
    case 'move': {
      const moved = { ...home, positions: { ...home.positions, [resident]: action.position } }
      if (home.room !== 'bedroom' || !action.bedSide) return wakeResident(moved, resident)
      const sleepers = Array.from({ length: 3 }, (_, i) => {
        const occupant = home.sleepers?.[i]
        return occupant === resident ? null : occupant ?? null
      })
      const near = action.bedSide === 'left' ? 0 : 1
      const slot = !sleepers[near] ? near : !sleepers[1 - near] ? 1 - near : 2
      if (sleepers[slot]) return moved
      sleepers[slot] = resident
      return { ...moved, sleepers, activity: { kind: 'nap', resident } }
    }
    case 'feed':
      if (home.room !== 'kitchen') return home
      return { ...home, snack: null, activity: { kind: 'feed', resident, snack: action.snack } }
  }
}
