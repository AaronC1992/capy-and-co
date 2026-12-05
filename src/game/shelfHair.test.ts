import { describe, expect, it } from 'vitest'
import { strandPoints } from './hair'
import { GROWTH_PER_SECOND } from './hairEditing'
import { isBald, MIN_LENGTH } from './hairLayout'
import { applyHairAir, applyHairCurl, applyHairLengths, applyHairSpray, createLook, createLooks, salonReducer } from './model'
import type { Look } from './model'
import { ShelfHairStroke } from './shelfHair'

function moveTool(stroke: ShelfHairStroke, look: Look, at: { x: number; y: number }, now: number): Look {
  const target = stroke.nearest(at, look)
  if (!target) return look
  const edit = stroke.work(look, at, target.rest, now, false)
  if (!edit) return look
  if (edit.tool === 'snip' || edit.tool === 'grow') return applyHairLengths(look, edit.edits)
  if (edit.tool === 'brush' || edit.tool === 'comb') return salonReducer({
    active: look.character, looks: { ...createLooks(), [look.character]: look }, history: [],
  }, { type: 'pose', locks: edit.locks, checkpoint: false }).looks[look.character]
  throw new Error('Expected a length or pose tool')
}

// Hold a fresh carried Grow bottle still at `at` from `start` for `ms`, one frame every 25 ms.
function holdGrow(look: Look, at: { x: number; y: number }, start: number, ms: number): Look {
  const grow = new ShelfHairStroke('grow', look, at, start)
  const rest = grow.nearest(at, look)!.rest
  expect(grow.work(look, at, rest, start, false)).toBeNull()
  for (let t = 25; t <= ms; t += 25) {
    const target = grow.nearest(at, look)
    expect(target).not.toBeNull()
    const edit = grow.work(look, at, target!.rest, start + t, false)
    if (edit?.tool === 'grow') look = applyHairLengths(look, edit.edits)
  }
  return look
}

describe('working with tools carried from bathroom furniture', () => {
  const index = 12
  it('lathers only the patch under the soap, and does not keep reapplying a stationary rub', () => {
    const look = createLook('mochi'), at = strandPoints(look.hair[index], index)[18]
    const soap = new ShelfHairStroke('soap', look, at, 0)
    expect(soap.nearest({ x: 250, y: 460 }, look)).toBeNull()
    const target = soap.nearest(at, look)!
    const lather = soap.work(look, at, target.rest, 15, false)
    expect(lather?.tool).toBe('soap')
    if (lather?.tool !== 'soap') throw new Error('Expected local lather')
    expect(lather.strands).toContain(index)
    expect(lather.strands.length).toBeLessThan(look.hair.length)
    expect(soap.work(look, at, target.rest, 200, false)).toBeNull()
  })

  it('sprays a carried can\'s color only where it is aimed, and paints more as it sweeps along the hair', () => {
    let look = createLook('mochi')
    const points = strandPoints(look.hair[index], index), at = points[18]
    const can = new ShelfHairStroke('color', look, at, 0, '#eb9c95')
    expect(can.nearest({ x: 250, y: 500 }, look)).toBeNull()
    const target = can.nearest(at, look)!
    const first = can.work(look, at, target.rest, 15, false)
    if (first?.tool !== 'color') throw new Error('Expected a local spray')
    look = applyHairSpray(look, first.edits)
    const painted = () => look.hair.flatMap(strand => strand.spray ?? []).filter(Boolean).length
    const sprayed = painted()
    expect(sprayed).toBeGreaterThan(0)
    expect(look.hair.filter(strand => strand.spray?.some(Boolean)).length).toBeLessThan(look.hair.length)
    // Holding the can still adds nothing, and the mist never replaces the lock's own color.
    expect(can.work(look, at, target.rest, 300, false)).toBeNull()
    expect(look.hair[index].color).toBe(createLook('mochi').hair[index].color)
    const along = points[8], next = can.nearest(along, look)!
    const more = can.work(look, along, next.rest, 400, false)
    if (more?.tool === 'color') look = applyHairSpray(look, more.edits)
    expect(painted()).toBeGreaterThan(sprayed)
  })

  it('curls progressively during contact, without counting time away on re-entry', () => {
    let look = createLook('mochi')
    const at = strandPoints(look.hair[index], index)[18]
    for (const start of [0, 4000]) {
      const curl = new ShelfHairStroke('curl', look, at, start)
      const rest = curl.nearest(at, look)!.rest
      expect(curl.work(look, at, rest, start, false)).toBeNull()
      for (let t = 25; t <= 250; t += 25) {
        const edit = curl.work(look, at, rest, start + t, false)
        if (edit?.tool === 'curl') look = applyHairCurl(look, edit.edits)
      }
      expect(look.hair[index].curl).toBeCloseTo(start === 0 ? .125 : .25)
      expect(look.hair.some(s => s.curl === 0)).toBe(true)
    }
  })

  it('gradually dries locks in the airflow without removing soap or saving flutter', () => {
    const base = createLook('mochi')
    base.hair = base.hair.map(s => ({ ...s, wetness: 1, soapy: true }))
    const at = strandPoints(base.hair[index], index)[18]
    const dryer = new ShelfHairStroke('blower', base, at, 0)
    dryer.work(base, at, dryer.nearest(at, base)!.rest, 0, false)
    const edit = dryer.work(base, at, dryer.nearest(at, base)!.rest, 50, false)
    if (edit?.tool !== 'blower') throw new Error('Expected a local drying step')
    const look = applyHairAir(base, edit.edits)
    expect(look.hair[index].wetness).toBeLessThan(1)
    expect(look.hair[index].wetness).toBeGreaterThan(0)
    expect(look.hair.some(s => s.wetness === 1)).toBe(true)
    expect(look.hair.every(s => s.soapy)).toBe(true)
    expect(dryer.flutter?.[index]?.some(v => Math.abs(v) > .01)).toBe(true)
  })

  it('can start drying a little farther from a lock without reaching across the room', () => {
    const look = createLook('mochi')
    look.hair = look.hair.map((strand, i) => ({ ...strand, length: i === index ? strand.length : MIN_LENGTH, wetness: 1 }))
    const edge = strandPoints(look.hair[index], index).slice(1).reduce((right, point) => point.x > right.x ? point : right)
    const at = { x: edge.x + 78, y: edge.y }, dryer = new ShelfHairStroke('blower', look, at, 0)
    expect(dryer.nearest({ x: edge.x + 82, y: edge.y }, look)).toBeNull()
    const target = dryer.nearest(at, look)
    expect(target?.distance).toBeCloseTo(78)
    dryer.work(look, at, target!.rest, 0, true)
    const edit = dryer.work(look, at, target!.rest, 50, true)
    if (edit?.tool !== 'blower') throw new Error('Expected the carried dryer to reach the wet lock')
    expect(applyHairAir(look, edit.edits).hair[index].wetness).toBeLessThan(1)
  })

  it('keeps growing the held patch while in contact, without counting time away on re-entry', () => {
    const original = createLook('mochi')
    expect(new ShelfHairStroke('grow', original, { x: 250, y: 460 }, 0).nearest({ x: 250, y: 460 }, original)).toBeNull()
    let look = original
    for (const [start, held] of [[0, 250], [4000, 500]]) {
      const before = look.hair[index].length
      look = holdGrow(look, strandPoints(look.hair[index], index)[12], start, held)
      expect(look.hair[index].length - before).toBeCloseTo(GROWTH_PER_SECOND * held / 1000, 6)
    }
    expect(look.hair[0]).toBe(original.hair[0])
  })

  it('reaches shaved scalp and grows it back', () => {
    const bald = applyHairLengths(createLook('mochi'), [{ index, length: MIN_LENGTH }])
    const root = strandPoints(bald.hair[index], index)[0]
    expect(new ShelfHairStroke('grow', bald, root, 0).nearest(root, bald)?.distance).toBe(0)
    const regrown = holdGrow(bald, root, 0, 200)
    expect(isBald(regrown.hair[index].length)).toBe(false)
    expect(regrown.hair[index].color).toBe(bald.hair[index].color)
  })

  it('stops at an abandoned tip after growth and can reach the newly grown hair instead', () => {
    const original = createLook('mochi')
    original.hair = original.hair.map((strand, i) => ({
      ...strand, length: i === 5 ? .45 : MIN_LENGTH,
      ...(i === 5 ? { bendX: 95, bendY: -60 } : {}),
    }))
    const root = strandPoints(original.hair[5], 5)[0]
    const oldTip = strandPoints(original.hair[5], 5)[24]
    const grow = new ShelfHairStroke('grow', original, root, 0)
    let look = original
    for (let now = 0; now <= 650; now += 25) {
      const edit = grow.work(look, root, grow.nearest(root, look)!.rest, now, false)
      if (edit?.tool === 'grow') look = applyHairLengths(look, edit.edits)
    }
    expect(look.hair[5].length - original.hair[5].length).toBeCloseTo(GROWTH_PER_SECOND * .65)
    expect(grow.nearest(oldTip, look)).toBeNull()
    const tip = strandPoints(look.hair[5], 5)[24]
    expect(grow.nearest(tip, look)?.distance).toBe(0)

    // The carry loop discards contact when it misses; returning starts a fresh timed hold.
    const resumed = holdGrow(look, tip, 4000, 50)
    expect(resumed.hair[5].length - look.hair[5].length).toBeCloseTo(GROWTH_PER_SECOND * .05)
    expect(resumed.hair[0]).toBe(original.hair[0])
  })

  it('brushes with the carried bristles, preserving roots and untouched hair without drifting on a hold', () => {
    const original = createLook('mochi')
    original.hair[5] = { ...original.hair[5], curl: 1 }
    const points = strandPoints(original.hair[5], 5), at = points[12]
    const brush = new ShelfHairStroke('brush', original, at, 0)
    let look = moveTool(brush, original, at, 0)
    expect(look.hair[5].curl).toBe(0)
    expect(look.hair[5].shape).toBeUndefined()
    for (let x = 3; x <= 30; x += 3) look = moveTool(brush, look, { x: at.x + x, y: at.y }, x * 5)
    const brushed = strandPoints(look.hair[5], 5)
    expect(brushed[12].x).toBeGreaterThan(points[12].x + 5)
    expect(brushed[0]).toEqual(points[0])
    expect(look.hair[0]).toBe(original.hair[0])
    expect(look.hair[5].length).toBe(original.hair[5].length)
    expect(moveTool(brush, look, { x: at.x + 30, y: at.y }, 1000)).toBe(look)
  })

  it('combs along the carried path only after real movement and preserves the hair before the touch', () => {
    const original = createLook('mochi'), points = strandPoints(original.hair[5], 5), at = points[12]
    const comb = new ShelfHairStroke('comb', original, at, 0)
    expect(moveTool(comb, original, at, 0)).toBe(original)
    expect(moveTool(comb, original, { x: at.x + .3, y: at.y }, 25)).toBe(original)
    let look = original
    for (let x = 3; x <= 36; x += 3) look = moveTool(comb, look, { x: at.x + x, y: at.y }, x * 5)
    const combed = strandPoints(look.hair[5], 5)
    expect(combed[24].x).toBeGreaterThan(points[24].x + 10)
    combed.slice(0, 10).forEach((point, step) => expect(point).toEqual(points[step]))
    expect(look.hair[0]).toBe(original.hair[0])
    expect(look.hair[5].length).toBe(original.hair[5].length)
    expect(moveTool(comb, look, { x: at.x + 36, y: at.y }, 1000)).toBe(look)
  })

  it('cuts at the carried blades, stays still on a hold and can shave down to the scalp', () => {
    const original = createLook('mochi'), at = strandPoints(original.hair[5], 5)[16]
    const scissors = new ShelfHairStroke('snip', original, at, 0)
    const cut = moveTool(scissors, original, at, 0)
    expect(cut.hair[5].length).toBeLessThan(original.hair[5].length)
    expect(strandPoints(cut.hair[5], 5)[24].y).toBeCloseTo(at.y)
    expect(cut.hair[0]).toBe(original.hair[0])
    expect(moveTool(scissors, cut, at, 1000)).toBe(cut)
    const root = strandPoints(cut.hair[5], 5)[0]
    const shaved = moveTool(scissors, cut, root, 1100)
    expect(shaved.hair[5].length).toBe(MIN_LENGTH)
    expect(moveTool(scissors, shaved, root, 2100)).toBe(shaved)
  })

  it('catches hair crossed by a fast scissor swipe even when both endpoints miss', () => {
    const original = createLook('mochi'), from = { x: 40, y: 145 }, to = { x: 460, y: 145 }
    const scissors = new ShelfHairStroke('snip', original, from, 0)
    expect(moveTool(scissors, original, from, 0)).toBe(original)
    const cut = moveTool(scissors, original, to, 25)
    expect(cut.hair[5].length).toBeLessThan(original.hair[5].length)
    expect(cut.hair[12]).toBe(original.hair[12])
    expect(moveTool(scissors, cut, to, 50)).toBe(cut)
  })
})
