import { describe, expect, it } from 'vitest'
import { CRIMP_PER_SECOND, HairCrimper } from './hairCurl'
import { crimpedPoints, drawStrand, strandPoints } from './hair'
import { MIN_LENGTH } from './hairLayout'
import { applyHairCrimp, applyHairCurl, applyHairLengths, createLook, createLooks, salonReducer } from './model'
import type { Look, SalonState } from './model'
import { freshSave, isLook, loadGame, saveGame, STORAGE_KEY } from './storage'
import type { StoragePort } from './storage'

const STRAND = 5
const middle = (look: Look, index = STRAND) => strandPoints(look.hair[index], index)[15]
const initial = (): SalonState => ({ active: 'mochi', looks: createLooks(), history: [] })
const memoryStorage = (): StoragePort => { const entries = new Map<string, string>(); return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => { entries.set(key, value) } } }

function hold(crimper: HairCrimper, look: Look, from: number, to: number, fps = 60): Look {
  const frames = Math.round((to - from) / 1000 * fps)
  let next = look
  for (let frame = 1; frame <= frames; frame++) next = applyHairCrimp(next, crimper.hold(next, from + (to - from) * frame / frames))
  return next
}

describe('the crimping iron', () => {
  it('crimps the locks under a held finger more and more, at the same pace whatever the frame rate, up to the tightest zigzag', () => {
    const look = createLook('mochi')
    for (const fps of [30, 60, 120]) {
      const next = hold(new HairCrimper(look, middle(look), 0), look, 0, 600, fps)
      expect(next.hair[STRAND].crimp).toBeCloseTo(CRIMP_PER_SECOND * 0.6, 6)
      expect(next.hair[STRAND].curl).toBe(0)
      const crimped = next.hair.flatMap((strand, index) => ((strand.crimp ?? 0) > 0 ? [index] : []))
      expect(crimped).toContain(STRAND)
      expect(crimped.length).toBeLessThan(look.hair.length / 4)
      next.hair.forEach((strand, index) => { if (!crimped.includes(index)) expect(strand).toBe(look.hair[index]) })
    }
    const crimper = new HairCrimper(look, middle(look), 0)
    const full = hold(crimper, look, 0, 3000)
    expect(full.hair[STRAND].crimp).toBe(1)
    expect(crimper.canCurl(full)).toBe(false)
    crimper.stop()
    expect(crimper.hold(look, 4000)).toEqual([])
  })
  it('is one texture or the other: crimping takes the curl out, curling takes the crimp out, and neither leaves a stray field', () => {
    const look = createLook('mochi')
    const curled = applyHairCurl(look, [{ index: STRAND, curl: 0.7 }])
    const crimped = applyHairCrimp(curled, [{ index: STRAND, crimp: 0.5 }])
    expect(crimped.hair[STRAND]).toMatchObject({ curl: 0, crimp: 0.5 })
    const recurled = applyHairCurl(crimped, [{ index: STRAND, curl: 0.4 }])
    expect(recurled.hair[STRAND].curl).toBe(0.4)
    expect(recurled.hair[STRAND]).not.toHaveProperty('crimp')
    expect(applyHairCrimp(recurled, [{ index: STRAND, crimp: 0 }]).hair[STRAND]).toBe(recurled.hair[STRAND])
    // Zero crimp on a crimped strand smooths it without leaving crimp: 0 behind.
    expect(applyHairCrimp(crimped, [{ index: STRAND, crimp: 0 }]).hair[STRAND]).not.toHaveProperty('crimp')
    // Bare scalp has nothing to crimp; out-of-range or missing locks are ignored.
    const bald = applyHairLengths(look, [{ index: STRAND, length: MIN_LENGTH }])
    expect(applyHairCrimp(bald, [{ index: STRAND, crimp: 1 }, { index: 99, crimp: 1 }, { index: 1.5, crimp: 1 }, { index: 2, crimp: Number.NaN }])).toBe(bald)
  })
  it('crimps the whole head a third at a time, and the comb, a wash or a reset smooth it out again', () => {
    const state = initial()
    const all = Array.from({ length: 65 }, (_, i) => i)
    const once = salonReducer(state, { type: 'style', tool: 'crimp', strands: all, color: '#000000', direction: 0, checkpoint: true })
    expect(once.looks.mochi.hair.every((strand) => strand.crimp === 0.34 && strand.curl === 0)).toBe(true)
    let thrice = once
    for (let press = 0; press < 2; press++) thrice = salonReducer(thrice, { type: 'style', tool: 'crimp', strands: all, color: '#000000', direction: 0, checkpoint: true })
    expect(thrice.looks.mochi.hair.every((strand) => strand.crimp === 1)).toBe(true)
    const curled = salonReducer(thrice, { type: 'style', tool: 'curl', strands: [STRAND], color: '#000000', direction: 0, checkpoint: true })
    expect(curled.looks.mochi.hair[STRAND]).toMatchObject({ curl: 0.34 })
    expect(curled.looks.mochi.hair[STRAND]).not.toHaveProperty('crimp')
    expect(salonReducer(thrice, { type: 'style', tool: 'comb', strands: [STRAND], color: '#000000', direction: 0, checkpoint: true }).looks.mochi.hair[STRAND]).not.toHaveProperty('crimp')
    expect(salonReducer(thrice, { type: 'style', tool: 'wash', strands: [STRAND], color: '#000000', direction: 0, checkpoint: true }).looks.mochi.hair[STRAND]).not.toHaveProperty('crimp')
    expect(salonReducer(thrice, { type: 'air', edits: [{ index: STRAND, rinse: true }], checkpoint: true }).looks.mochi.hair[STRAND]).not.toHaveProperty('crimp')
    expect(salonReducer(thrice, { type: 'pose', locks: [{ index: STRAND, flow: 0.2 }], checkpoint: true }).looks.mochi.hair[STRAND]).not.toHaveProperty('crimp')
    const held = salonReducer(state, { type: 'crimp', edits: [{ index: STRAND, crimp: 0.5 }], checkpoint: true })
    expect(held.history).toHaveLength(1)
    expect(salonReducer(held, { type: 'crimp', edits: [{ index: STRAND, crimp: 0.5 }], checkpoint: false })).toBe(held)
    expect(salonReducer(held, { type: 'undo' }).looks.mochi).toEqual(state.looks.mochi)
  })
  it('draws crimped hair as a zigzag along the strand, tighter and wider the more it is crimped, that never moves the roots', () => {
    const look = createLook('mochi')
    const points = strandPoints(look.hair[STRAND], STRAND)
    const light = crimpedPoints(points, 0.3, STRAND)
    const heavy = crimpedPoints(points, 1, STRAND)
    expect(light[0]).toEqual(points[0])
    expect(heavy[0]).toEqual(points[0])
    // Sideways swing from the strand's own line, measured near the tip where the crimp is fully built.
    const swing = (line: readonly Point[]) => {
      const tip = points[20]
      const near = line.filter((point) => Math.abs(point.y - tip.y) < 12)
      return Math.max(...near.map((point) => point.x)) - Math.min(...near.map((point) => point.x))
    }
    expect(swing(heavy)).toBeGreaterThan(swing(light))
    // Direction changes count the zigzag's corners: crimped hair turns far more often than straight hair.
    const corners = (line: readonly Point[]) => line.slice(2).filter((point, i) => Math.sign(point.x - line[i + 1].x) !== Math.sign(line[i + 1].x - line[i].x)).length
    expect(corners(heavy)).toBeGreaterThan(corners(light))
    expect(corners(light)).toBeGreaterThan(corners(crimpedPoints(points, 0, STRAND)))
    const drawn = drawStrand({ ...look.hair[STRAND], crimp: 1 }, STRAND, points)
    expect(drawn.stride).toBeGreaterThan(1)
    expect(drawn.path).not.toBe(drawStrand(look.hair[STRAND], STRAND, points).path)
    expect(drawStrand({ ...look.hair[STRAND], crimp: 1, curl: 0.5 }, STRAND, points).path).toBe(drawStrand({ ...look.hair[STRAND], curl: 0.5 }, STRAND, points).path)
  })
  it('keeps the crimp through a reload and rejects a broken one', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.looks.biscuit.hair[3] = { ...data.looks.biscuit.hair[3], crimp: 0.8 }
    expect(saveGame(storage, data)).toBeNull()
    expect(loadGame(storage)).toEqual({ data, error: null })
    for (const crimp of [1.5, -0.1, 'lots', null, Number.NaN]) {
      const broken = { ...data.looks.biscuit, hair: data.looks.biscuit.hair.map((strand, i) => i === 3 ? { ...strand, crimp } : strand) }
      expect(isLook(broken)).toBe(false)
      storage.setItem(STORAGE_KEY, JSON.stringify({ ...data, looks: { ...data.looks, biscuit: broken } }))
      expect(loadGame(storage).error).not.toBeNull()
    }
  })
})

type Point = { x: number; y: number }
