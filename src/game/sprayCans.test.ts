import { describe, expect, it } from 'vitest'
import { COLORS, GLITTER, RAINBOW } from './model'
import { addCan, dropCan, MAX_CANS, paintName, settleCan, SPRAY_PAINTS } from './sprayCans'
import type { SprayCan } from './sprayCans'

function spawn(count: number) {
  let cans: SprayCan[] = []
  const evicted: number[] = []
  for (let id = 1; id <= count; id++) {
    const next = addCan(cans, id, COLORS[id % COLORS.length])
    cans = next.cans
    evicted.push(...next.evicted.map(can => can.id))
  }
  return { cans, evicted }
}

describe('spray cans on the bathroom floor', () => {
  it('offers every color, plus rainbow and glitter, with a name', () => {
    expect(SPRAY_PAINTS).toEqual([...COLORS, RAINBOW, GLITTER])
    expect(SPRAY_PAINTS.map(paintName)).toContain('Strawberry')
    expect(paintName(RAINBOW)).toBe('Rainbow')
    expect(paintName(GLITTER)).toBe('Glitter')
  })

  it('keeps up to five cans, then removes the oldest ones as new ones appear', () => {
    expect(spawn(MAX_CANS)).toMatchObject({ evicted: [] })
    expect(spawn(MAX_CANS).cans.map(can => can.id)).toEqual([1, 2, 3, 4, 5])
    const more = spawn(8)
    expect(more.cans.map(can => can.id)).toEqual([4, 5, 6, 7, 8])
    expect(more.evicted).toEqual([1, 2, 3])
  })

  it('stands new cans apart on the floor, falling from the caddy', () => {
    const { cans } = spawn(MAX_CANS)
    for (const can of cans) {
      expect(can.fall).toBeGreaterThan(100)
      expect(can.y).toBeGreaterThanOrEqual(440)
    }
    expect(new Set(cans.map(can => `${can.x},${can.y}`)).size).toBe(MAX_CANS)
    const evictedAgain = addCan(cans, 6, '#b5a0d8')
    expect(evictedAgain.evicted.map(can => can.id)).toEqual([1])
    // The new can reuses the room the oldest one left.
    expect(evictedAgain.cans.at(-1)).toMatchObject({ x: cans[0].x, y: cans[0].y })
  })

  it('drops a released can straight down to the floor, and replays the fall each time', () => {
    const { cans } = spawn(2)
    const dropped = dropCan(cans, 2, { x: 700, y: 250 })
    expect(dropped[1]).toMatchObject({ x: 700, y: 468, shift: 0, drops: 1 })
    expect(dropped[1].fall).toBe(218)
    expect(dropped[0]).toBe(cans[0])
    expect(dropCan(dropped, 2, { x: 710, y: 480 })[1]).toMatchObject({ x: 710, y: 480, fall: 0, drops: 2 })
    expect(dropCan(dropped, 2, { x: 5000, y: 900 })[1]).toMatchObject({ x: 1490, y: 504 })
  })

  it('stops replaying the fall once a can has landed, without moving it', () => {
    const { cans } = spawn(2)
    const settled = settleCan(cans, 2)
    expect(settled[1]).toMatchObject({ x: cans[1].x, y: cans[1].y, fall: 0, shift: 0, drops: 0 })
    expect(settled[0]).toBe(cans[0])
    expect(settleCan(settled, 2)[1]).toBe(settled[1])
  })
})
