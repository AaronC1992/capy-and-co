import { describe, expect, it } from 'vitest'
import { HAIR_TIES, HAIRSTYLES, isHairTie, letHairDown, retieHair, styleHair } from './hairstyles'
import type { Hairstyle, HairTie } from './hairstyles'
import { createLook, createLooks, MAX_CLIPS, salonReducer, STRAND_COUNT } from './model'
import type { Clip, Look, SalonState } from './model'
import { strandPoints } from './hair'
import { clipPosition } from './accessories'
import { HAIR_SHAPE_LIMIT, isBald, isSideStrand, MIN_LENGTH } from './hairLayout'
import { freshSave, isLook, loadGame, saveGame, STORAGE_KEY } from './storage'
import type { StoragePort } from './storage'

const initial = (): SalonState => ({ active: 'mochi', looks: createLooks(), history: [] })
const styled = (look: Look, style: Hairstyle, tie: HairTie | null = 'scrunchie') => salonReducer({ active: 'mochi', looks: { ...createLooks(), mochi: look }, history: [] }, { type: 'hairstyle', ...styleHair(look, style, tie) }).looks.mochi
const memoryStorage = (): StoragePort => { const entries = new Map<string, string>(); return { getItem: (key) => entries.get(key) ?? null, setItem: (key, value) => { entries.set(key, value) } } }

const TIES_PER_STYLE: Record<Hairstyle, number> = {
  loose: 0, ponytail: 1, 'low-pony': 1, 'side-pony': 1, 'bubble-pony': 5, pigtails: 2, bunches: 2, bun: 1, 'space-buns': 2,
  'half-up': 1, braid: 2, 'pigtail-braids': 4, 'crown-braid': 1, mohawk: 0,
}

describe('updos', () => {
  it('poses every lock through its tie, grows hair that is too short to reach, and clips the chosen tie on where the hair is gathered', () => {
    const look = createLook('mochi')
    for (const style of HAIRSTYLES) {
      const { edits, clips } = styleHair(look, style, 'bobble')
      expect(edits).toHaveLength(STRAND_COUNT)
      const after = styled(look, style, 'bobble')
      const ties = clips.filter((clip) => isHairTie(clip.kind))
      expect(ties.every((clip) => clip.kind === 'bobble' && clip.strand !== undefined)).toBe(true)
      expect(ties.length).toBe(TIES_PER_STYLE[style])
      for (const tie of ties.slice(0, 1)) {
        const spot = clipPosition(after, tie)
        // Plenty of locks run right through the tie.
        const through = after.hair.filter((strand, index) => strandPoints(strand, index).some((point) => Math.hypot(point.x - spot.x, point.y - spot.y) < 4))
        expect(through.length).toBeGreaterThan(style === 'half-up' ? 15 : 20)
      }
      for (const [index, strand] of after.hair.entries()) {
        expect(strand.length).toBeGreaterThan(look.hair[index].length)
        expect(strand.shape).toHaveLength(48)
        expect(strand.shape!.every((value) => Math.abs(value) <= HAIR_SHAPE_LIMIT)).toBe(true)
      }
      expect(isLook(after)).toBe(true)
    }
  })
  it('parts pigtails and space buns down the middle, and winds a bun up on top of the head', () => {
    const look = createLook('mochi')
    // The hair beside the ears cannot grow as long as the rest, so it is left out of where the tips should reach.
    const tips = (style: Hairstyle) => styled(look, style).hair.map((strand, index) => strandPoints(strand, index).at(-1)!).filter((_, index) => !isSideStrand(index))
    for (const style of ['pigtails', 'bunches', 'space-buns', 'pigtail-braids'] as const) {
      const ends = tips(style)
      expect(ends.filter((tip) => tip.x < 250).length).toBeGreaterThan(22)
      expect(ends.filter((tip) => tip.x > 250).length).toBeGreaterThan(22)
    }
    expect(tips('pigtails').every((tip) => tip.y > 300)).toBe(true)
    expect(tips('bun').every((tip) => Math.hypot(tip.x - 250, tip.y - 90) < 60)).toBe(true)
    expect(tips('ponytail').every((tip) => tip.x > 300 && tip.y > 300)).toBe(true)
    expect(tips('braid').every((tip) => tip.x > 300 && tip.y > 330)).toBe(true)
    expect(tips('loose').every((tip) => tip.y > 330)).toBe(true)
    expect(tips('low-pony').every((tip) => tip.x > 300 && tip.y > 330)).toBe(true)
    expect(tips('bubble-pony').every((tip) => tip.x > 300 && tip.y > 240)).toBe(true)
    expect(tips('crown-braid').every((tip) => tip.x > 300 && tip.y > 250)).toBe(true)
    // A mohawk stands straight up from the middle of the head.
    expect(tips('mohawk').every((tip) => Math.abs(tip.x - 254) < 45 && tip.y < 90)).toBe(true)
  })
  it('never sweeps hair under the chin on its way to a tie, whichever side it is on', () => {
    const look = createLook('mochi')
    for (const style of HAIRSTYLES) {
      const after = styled(look, style)
      for (const [index, strand] of after.hair.entries()) {
        const points = strandPoints(strand, index)
        // Nothing passes through the face below the eyes and between the cheeks.
        expect(points.some((point) => point.y > 300 && point.y < 360 && point.x > 200 && point.x < 300), `${style} strand ${index}`).toBe(false)
      }
    }
  })
  it('swaps one updo for another in a single undo step, replacing the ties but keeping other clips, and leaves shaved patches alone', () => {
    let state = initial()
    state = salonReducer(state, { type: 'lengths', edits: [{ index: 7, length: MIN_LENGTH }], checkpoint: true })
    state = salonReducer(state, { type: 'clips', clips: [{ kind: 'daisy', x: 250, y: 400 }] })
    const before = state.looks.mochi
    const pigtails = salonReducer(state, { type: 'hairstyle', ...styleHair(before, 'pigtails', 'ribbon') })
    expect(pigtails.history).toHaveLength(state.history.length + 1)
    expect(pigtails.looks.mochi.clips.map((clip) => clip.kind)).toEqual(['daisy', 'ribbon', 'ribbon'])
    expect(isBald(pigtails.looks.mochi.hair[7].length)).toBe(true)
    expect(pigtails.looks.mochi.hair[7]).toBe(before.hair[7])
    const bun = salonReducer(pigtails, { type: 'hairstyle', ...styleHair(pigtails.looks.mochi, 'bun', 'claw') })
    expect(bun.looks.mochi.clips.map((clip) => clip.kind)).toEqual(['daisy', 'claw'])
    expect(salonReducer(bun, { type: 'undo' }).looks.mochi).toEqual(pigtails.looks.mochi)
    expect(salonReducer(pigtails, { type: 'undo' }).looks.mochi).toEqual(before)
    expect(bun.looks.biscuit).toBe(state.looks.biscuit)
  })
  it('never wears more clips than fit, and refuses a styling that would', () => {
    const state = initial()
    const full = { ...state.looks.mochi, clips: Array.from({ length: MAX_CLIPS }, (): Clip => ({ kind: 'star', x: 250, y: 400 })) }
    expect(styleHair(full, 'pigtails', 'scrunchie').clips).toHaveLength(MAX_CLIPS)
    const nearlyFull = { ...full, clips: full.clips.slice(1) }
    expect(styleHair(nearlyFull, 'pigtails', 'scrunchie').clips.filter((clip) => clip.kind === 'scrunchie')).toHaveLength(1)
    const tooMany = { ...styleHair(state.looks.mochi, 'bun', 'scrunchie'), clips: Array.from({ length: MAX_CLIPS + 1 }, (): Clip => ({ kind: 'scrunchie', x: 250, y: 120 })) }
    expect(salonReducer(state, { type: 'hairstyle', ...tooMany })).toBe(state)
  })
  it('shakes the hair out again: poses and ties go, length, color and curl and the other clips stay', () => {
    const look = { ...createLook('mochi'), clips: [{ kind: 'heart', x: 250, y: 400 } as Clip] }
    const up = styled(look, 'ponytail')
    const curled = { ...up, hair: up.hair.map((strand) => ({ ...strand, curl: 0.5, color: '#abcdef' })) }
    const down = salonReducer({ active: 'mochi', looks: { ...createLooks(), mochi: curled }, history: [] }, { type: 'hairstyle', ...letHairDown(curled) }).looks.mochi
    expect(down.clips).toEqual(look.clips)
    for (const [index, strand] of down.hair.entries()) {
      expect(strand.shape).toBeUndefined()
      expect(strand).toMatchObject({ length: curled.hair[index].length, curl: 0.5, color: '#abcdef' })
    }
    expect(letHairDown(down).edits).toEqual([])
  })
  it('keeps an updo and its ties through a reload', () => {
    const storage = memoryStorage()
    const data = freshSave()
    data.looks.cocoa = styled(data.looks.cocoa, 'space-buns', 'claw')
    expect(saveGame(storage, data)).toBeNull()
    const loaded = loadGame(storage)
    expect(loaded).toEqual({ data, error: null })
    expect(loaded.data.looks.cocoa.clips.map((clip) => clip.kind)).toEqual(['claw', 'claw'])
    const stored = JSON.parse(storage.getItem(STORAGE_KEY)!)
    stored.looks.cocoa.clips[0].kind = 'hairnet'
    storage.setItem(STORAGE_KEY, JSON.stringify(stored))
    expect(loadGame(storage).error).not.toBeNull()
  })
  it('offers every hair tie as a clip', () => {
    for (const tie of HAIR_TIES) expect(isHairTie(tie)).toBe(true)
    expect(isHairTie('bow')).toBe(false)
  })
  it('swaps the ties already in the hair for another kind right where they are, takes them out for no tie, and puts hair up bare', () => {
    const look = { ...createLook('mochi'), clips: [{ kind: 'heart', x: 250, y: 400 } as Clip] }
    const up = styled(look, 'pigtails', 'scrunchie')
    expect(up.clips.map((clip) => clip.kind)).toEqual(['heart', 'scrunchie', 'scrunchie'])
    const swapped = retieHair(up, 'claw')!
    expect(swapped.edits).toEqual([])
    expect(swapped.clips.map((clip) => clip.kind)).toEqual(['heart', 'claw', 'claw'])
    expect(swapped.clips.slice(1).map(({ kind: _kind, ...rest }) => rest)).toEqual(up.clips.slice(1).map(({ kind: _kind, ...rest }) => rest))
    expect(swapped.clips[0]).toBe(up.clips[0])
    const out = retieHair(up, null)!
    expect(out.clips).toEqual([up.clips[0]])
    // Only the ties change: the hair stays up, and it is one undo step.
    const state: SalonState = { active: 'mochi', looks: { ...createLooks(), mochi: up }, history: [] }
    const bare = salonReducer(state, { type: 'hairstyle', ...out })
    expect(bare.looks.mochi.hair).toBe(up.hair)
    expect(bare.looks.mochi.clips.map((clip) => clip.kind)).toEqual(['heart'])
    expect(bare.history).toHaveLength(1)
    expect(salonReducer(bare, { type: 'undo' }).looks.mochi).toEqual(up)
    // Nothing to retie when no ties are in, and an updo with no tie chosen goes up without any.
    expect(retieHair(look, 'bobble')).toBeNull()
    expect(retieHair(bare.looks.mochi, null)).toBeNull()
    const untied = styled(look, 'space-buns', null)
    expect(untied.clips).toEqual(look.clips)
    expect(untied.hair.every((strand) => strand.shape)).toBe(true)
  })
})
