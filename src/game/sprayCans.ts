import { COLOR_NAMES, COLORS, GLITTER, RAINBOW } from './model'

// Cans live on the 1520 x 520 bathroom picture, in the same units as the rest of its furniture.
export const MAX_CANS = 5
export const SPRAY_PAINTS: readonly string[] = [...COLORS, RAINBOW, GLITTER]
// Where a freshly dispensed can leaves the caddy on the storage shelf.
export const CAN_SPAWN = { x: 233, y: 284 }
// Cans stand on the floor in front of the cabinet, and anywhere else on the floor a friend lets one drop.
const SLOTS = [{ x: 120, y: 458 }, { x: 180, y: 472 }, { x: 292, y: 462 }, { x: 352, y: 474 }, { x: 236, y: 484 }]
const FLOOR = { minY: 468, maxY: 504, minX: 30, maxX: 1490 }

export interface SprayCan {
  id: number
  paint: string
  x: number
  y: number
  // How far the can still has to fall, and sideways to travel, to reach x, y when it is (re)placed.
  fall: number
  shift: number
  // Counts placements, so each one replays the falling animation.
  drops: number
}

export function paintName(paint: string): string {
  const index = (COLORS as readonly string[]).indexOf(paint)
  return index >= 0 ? COLOR_NAMES[index] : paint === RAINBOW ? 'Rainbow' : 'Glitter'
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

// A new can joins the end of the line. Once five are out, the oldest ones disappear to make room.
export function addCan(cans: readonly SprayCan[], id: number, paint: string): { cans: SprayCan[]; evicted: SprayCan[] } {
  const keep = Math.max(0, MAX_CANS - 1)
  const kept = cans.slice(Math.max(0, cans.length - keep))
  const slot = SLOTS.find(spot => kept.every(can => Math.hypot(can.x - spot.x, (can.y - spot.y) * 2) > 40)) ?? SLOTS[kept.length % SLOTS.length]
  return {
    cans: [...kept, { id, paint, x: slot.x, y: slot.y, fall: slot.y - CAN_SPAWN.y, shift: CAN_SPAWN.x - slot.x, drops: 0 }],
    evicted: cans.slice(0, cans.length - kept.length),
  }
}

// Once a can has landed it stays put, so coming back to the room doesn't replay its fall.
export function settleCan(cans: readonly SprayCan[], id: number): SprayCan[] {
  return cans.map(can => can.id === id && (can.fall || can.shift) ? { ...can, fall: 0, shift: 0 } : can)
}

// Let go of a can with its base at `at`: it falls straight down to the floor and stays where it lands.
export function dropCan(cans: readonly SprayCan[], id: number, at: { x: number; y: number }): SprayCan[] {
  const x = clamp(at.x, FLOOR.minX, FLOOR.maxX), y = clamp(at.y, FLOOR.minY, FLOOR.maxY)
  return cans.map(can => can.id === id ? { ...can, x, y, fall: Math.max(0, y - at.y), shift: 0, drops: can.drops + 1 } : can)
}
