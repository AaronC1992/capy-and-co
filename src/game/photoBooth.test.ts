import { describe, expect, it } from 'vitest'
import {
  castOf, dropSticker, flipSticker, freshScene, groupName, isOnPicture, isScene, MAX_CAPTION, MAX_STICKERS, nextStickerSpot, photoTitle, placeSticker, PLAIN_SCENE, raiseSticker, removeSticker,
  resizeSticker, rotateCast, SCENE, seatsFor, setCaption, setFace, STICKER_REACH, STICKER_SIZE, stickerAt, stickerReach, toggleCast, turnSticker,
} from './photoBooth'
import type { Scene, Sticker } from './photoBooth'

const withStickers = (stickers: Sticker[]): Scene => ({ ...freshScene(), stickers })

describe('photo booth scenes', () => {
  it('accepts every kind of scene a picture can be saved with', () => {
    expect(isScene(freshScene())).toBe(true)
    expect(isScene(PLAIN_SCENE)).toBe(true)
    expect(isScene({ background: 'party', frame: 'gold', face: 'surprised', stickers: [{ kind: 'paw', x: 0, y: 0 }, { kind: 'balloon', x: SCENE.width, y: SCENE.height }] })).toBe(true)
  })
  it('rejects scenes with pieces that do not exist, too many stickers, or stickers off the picture', () => {
    const sticker = { kind: 'heart', x: 100, y: 100 }
    for (const invalid of [{ background: 'moon' }, { frame: 'wood' }, { face: 'squint' }, { face: undefined }, { stickers: undefined }, { stickers: {} },
      { stickers: Array.from({ length: MAX_STICKERS + 1 }, () => sticker) }, { stickers: [{ ...sticker, kind: 'dragon' }] }, { stickers: [{ ...sticker, x: -1 }] },
      { stickers: [{ ...sticker, y: SCENE.height + 1 }] }, { stickers: [{ ...sticker, x: Number.NaN }] }, { stickers: [{ ...sticker, x: '5' }] }, { stickers: [{ kind: 'heart', x: 5 }] }, { stickers: [null] }]) {
      expect(isScene({ ...freshScene(), ...invalid }), JSON.stringify(invalid)).toBe(false)
    }
    expect(isScene(null)).toBe(false)
  })
  it('accepts the optional extras a picture can carry, and rejects broken ones', () => {
    const extras = {
      filter: 'dreamy', effect: 'glitter', caption: 'Best day', captionStyle: 'banner', cast: [{ id: 'mochi' }, { id: 'cocoa', face: 'giggle' }],
      stickers: [{ kind: 'crown', x: 10, y: 10, size: STICKER_SIZE.max, turn: 359, flip: true }, { kind: 'bubbles', x: 20, y: 20, size: STICKER_SIZE.min, turn: 0 }],
    }
    expect(isScene({ ...freshScene(), ...extras })).toBe(true)
    const sticker = { kind: 'heart', x: 100, y: 100 }
    for (const invalid of [{ filter: 'neon' }, { effect: 'fire' }, { captionStyle: 'comic' }, { caption: 7 }, { caption: 'x'.repeat(MAX_CAPTION + 1) },
      { cast: [] }, { cast: 'mochi' }, { cast: [{ id: 'mochi' }, { id: 'mochi' }] }, { cast: [{ id: 'nobody' }] }, { cast: [{ id: 'mochi', face: 'squint' }] },
      { cast: [{ id: 'mochi' }, { id: 'biscuit' }, { id: 'cocoa' }, { id: 'mochi' }] }, { stickers: [{ ...sticker, size: STICKER_SIZE.max + 0.1 }] },
      { stickers: [{ ...sticker, size: STICKER_SIZE.min - 0.1 }] }, { stickers: [{ ...sticker, size: '2' }] }, { stickers: [{ ...sticker, turn: 360 }] },
      { stickers: [{ ...sticker, turn: -1 }] }, { stickers: [{ ...sticker, flip: 1 }] }]) {
      expect(isScene({ ...freshScene(), ...invalid }), JSON.stringify(invalid)).toBe(false)
    }
  })
})

describe('stickers', () => {
  it('sticks a sticker where the picture is tapped, kept on the picture, without changing the old scene', () => {
    const scene = freshScene()
    const next = placeSticker(scene, 'star', { x: 120.04, y: 80.06 })
    expect(next.stickers).toEqual([{ kind: 'star', x: 120, y: 80.1 }])
    expect(scene.stickers).toEqual([])
    expect(placeSticker(next, 'cloud', { x: -40, y: 999 }).stickers[1]).toEqual({ kind: 'cloud', x: 0, y: SCENE.height })
  })
  it('stops adding stickers once the picture is full', () => {
    const full = withStickers(Array.from({ length: MAX_STICKERS }, (_, i): Sticker => ({ kind: 'heart', x: 20 + i * 30, y: 200 })))
    expect(placeSticker(full, 'star', { x: 10, y: 10 })).toBe(full)
  })
  it('finds a free spot for each new sticker until the picture is full, all on the picture', () => {
    let scene = freshScene()
    for (let i = 0; i < MAX_STICKERS; i++) {
      const spot = nextStickerSpot(scene.stickers)
      expect(isOnPicture(spot)).toBe(true)
      expect(scene.stickers.every((sticker) => Math.hypot(sticker.x - spot.x, sticker.y - spot.y) > STICKER_REACH)).toBe(true)
      scene = placeSticker(scene, 'sparkle', spot)
    }
    expect(scene.stickers).toHaveLength(MAX_STICKERS)
    // With every nice spot taken, the next one still lands on the picture.
    expect(isOnPicture(nextStickerSpot(scene.stickers))).toBe(true)
  })
  it('picks up the sticker on top when stickers overlap, and nothing when the tap misses', () => {
    const stickers: Sticker[] = [{ kind: 'heart', x: 100, y: 100 }, { kind: 'star', x: 110, y: 100 }, { kind: 'paw', x: 300, y: 300 }]
    expect(stickerAt(stickers, { x: 104, y: 100 })).toBe(1)
    expect(stickerAt(stickers, { x: 100 - STICKER_REACH, y: 100 })).toBe(0)
    expect(stickerAt(stickers, { x: 300, y: 300 + STICKER_REACH + 1 })).toBe(-1)
    expect(stickerAt([], { x: 0, y: 0 })).toBe(-1)
  })
  it('moves a dropped sticker, and peels it off when it is dropped off the picture', () => {
    const scene = withStickers([{ kind: 'heart', x: 100, y: 100 }, { kind: 'star', x: 200, y: 200 }, { kind: 'paw', x: 300, y: 300 }])
    expect(dropSticker(scene, 1, { x: 50.04, y: SCENE.height }).stickers).toEqual([{ kind: 'heart', x: 100, y: 100 }, { kind: 'star', x: 50, y: SCENE.height }, { kind: 'paw', x: 300, y: 300 }])
    expect(dropSticker(scene, 1, { x: 200, y: -1 }).stickers.map((sticker) => sticker.kind)).toEqual(['heart', 'paw'])
    expect(dropSticker(scene, 0, { x: SCENE.width + 5, y: 100 }).stickers.map((sticker) => sticker.kind)).toEqual(['star', 'paw'])
    expect(scene.stickers[1]).toEqual({ kind: 'star', x: 200, y: 200 })
  })
  it('makes a sticker bigger or smaller between a speck and a poster, leaving the others and the old scene alone', () => {
    const scene = withStickers([{ kind: 'heart', x: 100, y: 100 }, { kind: 'star', x: 200, y: 200 }])
    const bigger = resizeSticker(scene, 0, 1.25)
    expect(bigger.stickers[0]).toEqual({ kind: 'heart', x: 100, y: 100, size: 1.25 })
    expect(bigger.stickers[1]).toBe(scene.stickers[1])
    expect(scene.stickers[0].size).toBeUndefined()
    expect(resizeSticker(resizeSticker(scene, 0, 1.25), 0, 1.25).stickers[0].size).toBe(1.56)
    let huge = scene
    let tiny = scene
    for (let i = 0; i < 20; i++) {
      huge = resizeSticker(huge, 0, 1.25)
      tiny = resizeSticker(tiny, 0, 1 / 1.25)
    }
    expect(huge.stickers[0].size).toBe(STICKER_SIZE.max)
    expect(tiny.stickers[0].size).toBe(STICKER_SIZE.min)
    expect(isScene(huge) && isScene(tiny)).toBe(true)
    expect(resizeSticker(scene, 5, 2)).toBe(scene)
  })
  it('turns a sticker round and back past a full turn, and flips it back and forth', () => {
    const scene = withStickers([{ kind: 'heart', x: 100, y: 100 }])
    expect(turnSticker(scene, 0, 15).stickers[0].turn).toBe(15)
    expect(turnSticker(scene, 0, -15).stickers[0].turn).toBe(345)
    expect(turnSticker(turnSticker(scene, 0, 345), 0, 30).stickers[0].turn).toBe(15)
    expect(turnSticker(turnSticker(scene, 0, 90), 0, -90).stickers[0].turn).toBe(0)
    expect(flipSticker(scene, 0).stickers[0].flip).toBe(true)
    expect(flipSticker(flipSticker(scene, 0), 0).stickers[0].flip).toBe(false)
    expect(isScene(turnSticker(flipSticker(scene, 0), 0, -15))).toBe(true)
    expect(turnSticker(scene, 3, 15)).toBe(scene)
    expect(flipSticker(scene, 3)).toBe(scene)
  })
  it('makes a big sticker easy to catch and a small one no harder than a fingertip', () => {
    expect(stickerReach({ kind: 'heart', x: 0, y: 0 })).toBe(STICKER_REACH)
    expect(stickerReach({ kind: 'heart', x: 0, y: 0, size: 2 })).toBe(STICKER_REACH * 2)
    expect(stickerReach({ kind: 'heart', x: 0, y: 0, size: STICKER_SIZE.min })).toBe(18)
    expect(stickerAt([{ kind: 'heart', x: 100, y: 100, size: 2 }], { x: 100 + STICKER_REACH * 2, y: 100 })).toBe(0)
  })
  it('brings a sticker to the front, and removes one', () => {
    const scene = withStickers([{ kind: 'heart', x: 1, y: 1 }, { kind: 'star', x: 2, y: 2 }, { kind: 'paw', x: 3, y: 3 }])
    expect(raiseSticker(scene, 0).stickers.map((sticker) => sticker.kind)).toEqual(['star', 'paw', 'heart'])
    expect(raiseSticker(scene, 2)).toEqual(scene)
    expect(raiseSticker(scene, 9)).toBe(scene)
    expect(removeSticker(scene, 1).stickers.map((sticker) => sticker.kind)).toEqual(['heart', 'paw'])
    expect(scene.stickers).toHaveLength(3)
  })
})

describe('friends in the picture', () => {
  const alone = freshScene()
  it('starts with the friend whose picture it is, and keeps pictures from before group photos at one friend', () => {
    expect(castOf(alone, 'cocoa')).toEqual([{ id: 'cocoa' }])
    expect(castOf({ ...alone, cast: [{ id: 'mochi' }, { id: 'biscuit' }] }, 'cocoa').map((member) => member.id)).toEqual(['mochi', 'biscuit'])
    expect(seatsFor(1)).toHaveLength(1)
    expect(seatsFor(2)).toHaveLength(2)
    expect(seatsFor(3)).toHaveLength(3)
    expect(seatsFor(0)).toHaveLength(1)
    expect(seatsFor(9)).toHaveLength(3)
    for (const count of [1, 2, 3]) {
      const xs = seatsFor(count).map((seat) => seat.x)
      expect(xs).toEqual([...xs].sort((a, b) => a - b))
      expect(seatsFor(count).every((seat) => seat.x > 0 && seat.x < SCENE.width && seat.scale > 0 && seat.scale <= 1)).toBe(true)
    }
  })
  it('brings friends in up to three and sends them out again, always leaving somebody', () => {
    const two = toggleCast(alone, 'biscuit', 'mochi')
    expect(two.cast).toEqual([{ id: 'mochi' }, { id: 'biscuit' }])
    expect(alone.cast).toBeUndefined()
    const three = toggleCast(two, 'cocoa', 'mochi')
    expect(three.cast?.map((member) => member.id)).toEqual(['mochi', 'biscuit', 'cocoa'])
    expect(isScene(three)).toBe(true)
    expect(toggleCast(three, 'matcha', 'mochi')).toBe(three)
    expect(toggleCast(three, 'biscuit', 'mochi').cast?.map((member) => member.id)).toEqual(['mochi', 'cocoa'])
    expect(toggleCast(alone, 'mochi', 'mochi')).toBe(alone)
    expect(toggleCast({ ...alone, cast: [{ id: 'cocoa' }] }, 'cocoa', 'mochi').cast).toEqual([{ id: 'cocoa' }])
  })
  it('walks everyone one place along, with a lone friend staying put', () => {
    const three: Scene = { ...alone, cast: [{ id: 'mochi' }, { id: 'biscuit', face: 'giggle' }, { id: 'cocoa' }] }
    expect(rotateCast(three, 'mochi').cast).toEqual([{ id: 'biscuit', face: 'giggle' }, { id: 'cocoa' }, { id: 'mochi' }])
    expect(rotateCast(rotateCast(rotateCast(three, 'mochi'), 'mochi'), 'mochi').cast).toEqual(three.cast)
    expect(rotateCast(alone, 'mochi')).toBe(alone)
  })
  it('gives a face to the whole group or to one friend only', () => {
    const group: Scene = { ...alone, face: 'calm', cast: [{ id: 'mochi', face: 'giggle' }, { id: 'cocoa' }] }
    expect(setFace(group, 'surprised', 'mochi').cast).toEqual([{ id: 'mochi' }, { id: 'cocoa' }])
    expect(setFace(group, 'surprised', 'mochi').face).toBe('surprised')
    expect(setFace(group, 'happy', 'mochi', 'cocoa').cast).toEqual([{ id: 'mochi', face: 'giggle' }, { id: 'cocoa', face: 'happy' }])
    expect(setFace(group, 'happy', 'mochi', 'cocoa').face).toBe('calm')
    expect(setFace(alone, 'giggle', 'mochi')).toEqual({ ...alone, face: 'giggle' })
    expect(isScene(setFace(group, 'happy', 'mochi', 'cocoa'))).toBe(true)
  })
  it('names a group of friends and its picture', () => {
    expect(groupName(['Mochi'])).toBe('Mochi')
    expect(groupName(['Mochi', 'Cocoa'])).toBe('Mochi & Cocoa')
    expect(groupName(['Mochi', 'Biscuit', 'Cocoa'])).toBe('Mochi, Biscuit & Cocoa')
    expect(groupName([])).toBe('Friend')
    expect(photoTitle(['Mochi'])).toBe("Mochi's good hair day")
    expect(photoTitle(['Mochi', 'Cocoa'])).toBe("Mochi & Cocoa's good hair day")
    expect(photoTitle(['Mochi', 'Biscuit', 'Cocoa'])).toBe("The whole crew's good hair day")
  })
})

describe('words on the picture', () => {
  it('keeps what is written, cut to fit, and takes the words off when they are blank', () => {
    const scene = freshScene()
    expect(setCaption(scene, 'Best day').caption).toBe('Best day')
    expect(scene.caption).toBeUndefined()
    expect(setCaption(scene, 'x'.repeat(MAX_CAPTION + 10)).caption).toHaveLength(MAX_CAPTION)
    expect(isScene(setCaption(scene, 'x'.repeat(MAX_CAPTION + 10)))).toBe(true)
    const written = setCaption(scene, 'Best day')
    expect('caption' in setCaption(written, '')).toBe(false)
    expect('caption' in setCaption(written, '   ')).toBe(false)
  })
})
