import { describe, expect, it } from 'vitest'
import { sprayStroke, sprayTargets } from './colorSpray'
import { RAINBOW_COLORS, rootColor } from './dye'
import { applyHairAir, applyHairLengths, applyHairSpray, createLook, GLITTER, RAINBOW } from './model'
import { MIN_LENGTH } from './hairLayout'

describe('color sprays', () => {
  it('can color two places on one lock independently, and skips bare scalp and distant locks', () => {
    const look = createLook('mochi')
    look.hair[6].length = MIN_LENGTH
    const targets = sprayTargets(look)
    const tip = targets[5].at(-1)!
    const root = targets[5][0]
    const tips = applyHairSpray(look, sprayStroke(look, targets, tip, tip, '#abcdef'))
    const both = applyHairSpray(tips, sprayStroke(tips, targets, root, root, '#123456'))
    expect(tips.hair[5].spray?.at(-1)).toBe('#abcdef')
    expect(rootColor(tips.hair[5])).toBe(look.hair[5].color)
    expect(rootColor(both.hair[5])).toBe('#123456')
    expect(both.hair[5].spray?.at(-1)).toBe('#abcdef')
    expect(both.hair[5].spray?.[Math.floor(targets[5].length / 2)]).toBeNull()
    expect(both.hair[6]).toBe(look.hair[6])
    expect(both.hair[0]).toBe(look.hair[0])
    expect(sprayStroke(both, targets, root, root, '#123456')).toEqual([])
  })

  it('covers the middle of a fast rainbow swipe and gives the same bands at any pointer sample rate', () => {
    const look = createLook('cocoa')
    const targets = sprayTargets(look)
    const from = { x: 180, y: 145 }, middle = { x: 250, y: 145 }, to = { x: 320, y: 145 }
    const swift = applyHairSpray(look, sprayStroke(look, targets, from, to, RAINBOW))
    const first = applyHairSpray(look, sprayStroke(look, targets, from, middle, RAINBOW))
    const slow = applyHairSpray(first, sprayStroke(first, targets, middle, to, RAINBOW))
    expect(slow).toEqual(swift)
    expect(swift.hair[5].spray?.some(Boolean)).toBe(true)
    const colors = new Set(swift.hair.flatMap(s => s.spray?.filter(Boolean) ?? []))
    expect(colors).toEqual(new Set(RAINBOW_COLORS))
  })

  it('layers glitter over a colored tip, rinses clean, and never regrows a cut-off patch', () => {
    const look = createLook('biscuit')
    const targets = sprayTargets(look)
    const tip = targets[3].at(-1)!
    const colored = applyHairSpray(look, sprayStroke(look, targets, tip, tip, '#abcdef'))
    const sparkly = applyHairSpray(colored, sprayStroke(colored, targets, tip, tip, GLITTER))
    expect(sparkly.hair[3].spray).toBe(colored.hair[3].spray)
    expect(sparkly.hair[3].glitterMask?.at(-1)).toBe(true)
    expect(sparkly.hair[3].glitterMask?.[0]).toBe(false)
    const washed = applyHairAir(sparkly, [{ index: 3, rinse: true }])
    const trimmed = applyHairLengths(sparkly, [{ index: 3, length: 0.1 }])
    const grown = applyHairLengths(trimmed, [{ index: 3, length: 1 }])
    for (const clean of [washed, grown]) {
      expect(clean.hair[3].spray).toBeUndefined()
      expect(clean.hair[3].glitterMask).toBeUndefined()
    }
    expect(sparkly.hair[3].spray?.at(-1)).toBe('#abcdef')
  })
})
