import { describe, expect, it } from 'vitest'
import { createLook } from './model'
import type { Look } from './model'
import { directChange, FACE_ZONES, MAKEUP_TIME, MakeupStroke } from './makeupApply'
import type { MakeupJob } from './makeupApply'

const look = createLook('mochi')
const lipstick: MakeupJob = { kind: 'apply', slot: 'lipstick', item: 'cherry' }
const mouth = { x: FACE_ZONES.lipstick[0].x, y: FACE_ZONES.lipstick[0].y }

// Holds the tool still at `at` for `ms`, in 16 ms frames, and returns the first change it makes.
function holdFor(stroke: MakeupStroke, at: { x: number; y: number }, ms: number, start: number, face = look) {
  for (let t = 16; t <= ms; t += 16) {
    const { change } = stroke.hold(stroke.aim(at, face), start + t)
    if (change) return change
  }
  return undefined
}

describe('makeup on a face', () => {
  it('needs the tool held on the right spot, not just brushed past', () => {
    const stroke = new MakeupStroke(lipstick, 0)
    expect(holdFor(stroke, mouth, MAKEUP_TIME / 2, 0)).toBeUndefined()
    expect(holdFor(new MakeupStroke(lipstick, 0), mouth, MAKEUP_TIME + 50, 0)).toEqual({ slot: 'lipstick', item: 'cherry' })
  })

  it('ignores spots that belong to other makeup', () => {
    const stroke = new MakeupStroke(lipstick, 0)
    const cheek = FACE_ZONES.blush[0]
    expect(stroke.aim(cheek, look)).toBeNull()
    expect(holdFor(stroke, cheek, MAKEUP_TIME * 2, 0)).toBeUndefined()
  })

  it('starts over when the tool is pulled away', () => {
    const stroke = new MakeupStroke(lipstick, 0)
    holdFor(stroke, mouth, MAKEUP_TIME * .8, 0)
    for (let t = 1; t <= 20; t++) stroke.hold(null, MAKEUP_TIME * .8 + t * 16)
    expect(stroke.hold(null, 2000).progress).toBe(0)
    expect(holdFor(stroke, mouth, MAKEUP_TIME * .5, 2000)).toBeUndefined()
  })

  it('forgives a slip shorter than a blink', () => {
    const stroke = new MakeupStroke(lipstick, 0)
    holdFor(stroke, mouth, MAKEUP_TIME * .6, 0)
    stroke.hold(null, MAKEUP_TIME * .6 + 48)
    expect(holdFor(stroke, mouth, MAKEUP_TIME * .6, MAKEUP_TIME * .6 + 48)).toEqual({ slot: 'lipstick', item: 'cherry' })
  })

  it('does not count a stalled frame as a long touch', () => {
    const stroke = new MakeupStroke(lipstick, 0)
    expect(stroke.hold(stroke.aim(mouth, look), 5000).change).toBeUndefined()
  })

  it('has nothing to do where the friend already wears it', () => {
    const wearing: Look = { ...look, lipstick: 'cherry' }
    expect(new MakeupStroke(lipstick, 0).aim(mouth, wearing)).toBeNull()
  })

  it('wipes only the makeup that is on, wherever the pad touches', () => {
    const remover = new MakeupStroke({ kind: 'remove' }, 0)
    expect(remover.aim(mouth, look)).toBeNull()
    const made: Look = { ...look, lipstick: 'berry', blush: 'rosy' }
    expect(remover.aim(mouth, made)?.slot).toBe('lipstick')
    expect(holdFor(remover, FACE_ZONES.blush[1], MAKEUP_TIME + 50, 0, made)).toEqual({ slot: 'blush', item: 'none' })
  })

  it('restarts the clock when the pad moves to a different spot', () => {
    const made: Look = { ...look, lipstick: 'berry', blush: 'rosy' }
    const remover = new MakeupStroke({ kind: 'remove' }, 0)
    holdFor(remover, mouth, MAKEUP_TIME * .8, 0, made)
    expect(holdFor(remover, FACE_ZONES.blush[0], MAKEUP_TIME * .5, MAKEUP_TIME * .8, made)).toBeUndefined()
  })

  it('lets the keyboard finish the job in one press, or wipe one kind of makeup at a time', () => {
    const made: Look = { ...look, blush: 'rosy', lipstick: 'berry' }
    expect(directChange(lipstick, look)).toEqual({ slot: 'lipstick', item: 'cherry' })
    expect(directChange(lipstick, { ...look, lipstick: 'cherry' })).toBeNull()
    expect(directChange({ kind: 'remove' }, made)).toEqual({ slot: 'blush', item: 'none' })
    expect(directChange({ kind: 'remove' }, { ...made, blush: 'none' })).toEqual({ slot: 'lipstick', item: 'none' })
    expect(directChange({ kind: 'remove' }, look)).toBeNull()
  })
})
