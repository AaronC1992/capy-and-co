import { describe, expect, it } from 'vitest'
import { freshHome, homeReducer, isHomeState, plushieHeldBy, releasePlushies, roomPosition, SNACKS } from './home'
import { DANCES, danceAssignments } from './dances'
import { CHARACTERS } from './model'

describe('household rooms and activities', () => {
  it('uses the travel left after the entire resident fits, including at the edges', () => {
    const room = { width: 500, height: 300 }, resident = { width: 200, height: 100 }
    expect(roomPosition(150, 50, room, resident)).toEqual({ x: 0.5, y: 0.25 })
    expect(roomPosition(490, -5, room, resident)).toEqual({ x: 1, y: 0 })
    expect(roomPosition(0, 0, resident, resident)).toEqual({ x: 0.5, y: 0.5 })
  })
  it('starts in the living room without need meters or timed survival state', () => {
    const home = freshHome()
    expect(home.room).toBe('living-room')
    expect(home.musicPlaying).toBe(false)
    expect(home.snack).toBeNull()
    expect(home.activity).toBeNull()
    expect(home).not.toHaveProperty('needs')
  })

  it('switches among four rooms and turns off a playing radio when leaving the living room', () => {
    const home = freshHome()
    const music = homeReducer(home, { type: 'music' }, 'mochi')
    expect(music.musicPlaying).toBe(true)
    expect(home.musicPlaying).toBe(false)
    const kitchen = homeReducer(music, { type: 'room', room: 'kitchen' }, 'mochi')
    expect(kitchen.room).toBe('kitchen')
    expect(kitchen.musicPlaying).toBe(false)
    expect(homeReducer(kitchen, { type: 'room', room: 'bedroom' }, 'mochi').room).toBe('bedroom')
    expect(homeReducer(kitchen, { type: 'room', room: 'bathroom' }, 'mochi').room).toBe('bathroom')
    expect(homeReducer(kitchen, { type: 'room', room: 'living-room' }, 'mochi').room).toBe('living-room')
  })

  it('lets the radio be switched by anyone, only in the living room', () => {
    const home = freshHome()
    const on = homeReducer(home, { type: 'music' }, 'mochi')
    expect(on).toMatchObject({ musicPlaying: true, activity: { kind: 'music', resident: 'mochi' } })
    expect(homeReducer(on, { type: 'music' }, 'mochi').musicPlaying).toBe(false)
    expect(homeReducer(home, { type: 'music' }, null).musicPlaying).toBe(true)
    const kitchen = homeReducer(home, { type: 'room', room: 'kitchen' }, null)
    expect(homeReducer(kitchen, { type: 'music' }, 'mochi')).toBe(kitchen)
  })

  it('switches lamps independently in empty rooms without changing the radio or forgetting other rooms', () => {
    const playing = homeReducer(freshHome(), { type: 'music' }, null)
    const dark = homeReducer(homeReducer(playing, { type: 'lamp', lamp: 'floor' }, null), { type: 'lamp', lamp: 'side-table' }, null)
    expect(dark).toMatchObject({ lampsOff: ['floor', 'side-table'], musicPlaying: true })
    const bedroom = homeReducer(dark, { type: 'room', room: 'bedroom' }, null)
    expect(homeReducer(bedroom, { type: 'lamp', lamp: 'floor' }, null)).toBe(bedroom)
    const night = homeReducer(bedroom, { type: 'lamp', lamp: 'bedside' }, null)
    expect(isHomeState(JSON.parse(JSON.stringify(night)))).toBe(true)
    const back = homeReducer(night, { type: 'room', room: 'living-room' }, null)
    expect(homeReducer(back, { type: 'lamp', lamp: 'floor' }, null).lampsOff).toEqual(['side-table', 'bedside'])
    for (const lampsOff of ['floor', ['unknown'], ['floor', 'floor']]) expect(isHomeState({ ...night, lampsOff })).toBe(false)
  })

  it('gives each plushie to one friend at a time and each friend one plushie', () => {
    const home = freshHome()
    const mochi = homeReducer(home, { type: 'hold', plushie: 'bear' }, 'mochi')
    expect(mochi.plushies).toEqual({ bear: 'mochi' })
    expect(mochi.activity).toEqual({ kind: 'toy', resident: 'mochi' })
    expect(plushieHeldBy(mochi, 'mochi')).toBe('bear')
    expect(homeReducer(mochi, { type: 'hold', plushie: 'bear' }, 'mochi')).toBe(mochi)
    expect(homeReducer(mochi, { type: 'hold', plushie: 'bear' }, 'cocoa').plushies).toEqual({ bear: 'cocoa' })
    expect(homeReducer(mochi, { type: 'hold', plushie: 'bunny' }, 'mochi').plushies).toEqual({ bunny: 'mochi' })
    const both = homeReducer(mochi, { type: 'hold', plushie: 'bunny' }, 'biscuit')
    expect(both.plushies).toEqual({ bear: 'mochi', bunny: 'biscuit' })
    expect(isHomeState(JSON.parse(JSON.stringify(both)))).toBe(true)
    expect(homeReducer(home, { type: 'hold', plushie: 'bear' }, null)).toBe(home)
    const kitchen = homeReducer(home, { type: 'room', room: 'kitchen' }, null)
    expect(homeReducer(kitchen, { type: 'hold', plushie: 'bear' }, 'mochi')).toBe(kitchen)
  })

  it('puts a plushie back when it is let go or its friend leaves', () => {
    const both = homeReducer(homeReducer(freshHome(), { type: 'hold', plushie: 'bear' }, 'mochi'), { type: 'hold', plushie: 'bunny' }, 'biscuit')
    const released = homeReducer(both, { type: 'release', plushie: 'bear' }, null)
    expect(released.plushies).toEqual({ bunny: 'biscuit' })
    expect(released.activity).toEqual({ kind: 'toy', resident: 'biscuit' })
    expect(homeReducer(released, { type: 'release', plushie: 'bear' }, null)).toBe(released)
    expect(releasePlushies(both, 'biscuit').plushies).toEqual({ bear: 'mochi' })
    expect(releasePlushies(both, 'cocoa')).toBe(both)
    expect(releasePlushies(released, 'biscuit').activity).toBeNull()
  })

  it('shares the pillow plush in the bedroom without taking living-room toys or waking a sleeper', () => {
    const living = homeReducer(freshHome(), { type: 'hold', plushie: 'bear' }, 'mochi')
    const take = { type: 'hold', plushie: 'sleepy-capy' } as const
    expect(homeReducer(living, take, 'cocoa')).toBe(living)
    const bedroom = homeReducer(living, { type: 'room', room: 'bedroom' }, null)
    expect(homeReducer(bedroom, { type: 'hold', plushie: 'bear' }, 'cocoa')).toBe(bedroom)
    const first = homeReducer(bedroom, take, 'cocoa')
    const napping = homeReducer(first, { type: 'move', bedSide: 'left', position: { x: .4, y: .8 } }, 'truffle')
    const shared = homeReducer(napping, take, 'truffle')
    expect(shared.sleepers).toEqual(['truffle', null, null])
    expect(shared.plushies).toEqual({ bear: 'mochi', 'sleepy-capy': 'truffle' })
    expect(plushieHeldBy(shared, 'cocoa')).toBeNull()
    expect(homeReducer(shared, { type: 'release', plushie: 'sleepy-capy' }, null).plushies).toEqual({ bear: 'mochi' })
  })

  it('rejects plushie saves that cannot happen', () => {
    const save = (plushies: unknown) => isHomeState({ ...freshHome(), plushies })
    expect(save({ bear: 'mochi', bunny: 'cocoa' })).toBe(true)
    expect(save({})).toBe(true)
    expect(save({ bear: 'mochi', bunny: 'mochi' })).toBe(false)
    expect(save({ bear: 'stranger' })).toBe(false)
    expect(save({ rattle: 'mochi' })).toBe(false)
    expect(save([])).toBe(false)
  })

  it('hands every friend a different dance, reshuffled by the seed', () => {
    expect(DANCES.length).toBeGreaterThanOrEqual(5)
    const seen = new Set<string>()
    for (let seed = 1; seed <= 40; seed++) {
      const moves = Object.values(danceAssignments(seed))
      expect(new Set(moves).size).toBe(CHARACTERS.length)
      expect(danceAssignments(seed)).toEqual(danceAssignments(seed))
      seen.add(JSON.stringify(danceAssignments(seed)))
    }
    expect(seen.size).toBeGreaterThan(5)
    expect(new Set(Object.values(danceAssignments(7))).size).toBe(CHARACTERS.length)
  })

  it('serves the dropped portion to its recipient even with a different snack in an older save', () => {
    const kitchen = homeReducer(freshHome(), { type: 'room', room: 'kitchen' }, 'biscuit')
    const fed = homeReducer({ ...kitchen, snack: 'oat-bites' }, { type: 'feed', snack: 'berry-bowl' }, 'biscuit')
    expect(fed.snack).toBeNull()
    expect(fed.activity).toEqual({ kind: 'feed', resident: 'biscuit', snack: 'berry-bowl' })
    expect(fed).not.toHaveProperty('needs')
  })

  it('still accepts older bathroom saves whose last activity was a bubble bath', () => {
    expect(isHomeState({ ...freshHome(), room: 'bathroom', activity: { kind: 'bath', resident: 'cocoa' } })).toBe(true)
  })

  it('only tucks in the friend moved onto a bedroom mattress and wakes them independently', () => {
    const drop = { type: 'move', bedSide: 'right', position: { x: .5, y: .8 } } as const
    const home = freshHome()
    expect(homeReducer(home, drop, 'mochi').sleepers).toBeUndefined()
    const bedroom = homeReducer(home, { type: 'room', room: 'bedroom' }, null)
    const first = homeReducer(bedroom, drop, 'cocoa')
    expect(first.sleepers).toEqual([null, 'cocoa', null])
    const both = homeReducer(homeReducer(first, drop, 'mochi'), drop, 'mochi')
    expect(both.sleepers).toEqual(['mochi', 'cocoa', null])
    const full = homeReducer(both, drop, 'biscuit')
    expect(full.sleepers).toEqual(['mochi', 'cocoa', 'biscuit'])
    const waiting = homeReducer(full, drop, 'truffle')
    expect(waiting.sleepers).toEqual(full.sleepers)
    expect(waiting.positions?.truffle).toEqual(drop.position)
    const vacancy = homeReducer(waiting, { ...drop, bedSide: null }, 'cocoa')
    expect(homeReducer(vacancy, drop, 'truffle').sleepers).toEqual(['mochi', 'truffle', 'biscuit'])
    expect(both.activity).toEqual({ kind: 'nap', resident: 'mochi' })
    expect(isHomeState(JSON.parse(JSON.stringify(both)))).toBe(true)
    const woke = homeReducer(both, { ...drop, bedSide: null }, 'mochi')
    expect(woke.sleepers).toEqual([null, 'cocoa', null])
    expect(woke.activity).toBeNull()
    expect(isHomeState({ ...woke, sleepers: ['unknown'] })).toBe(false)
  })

  it('serves every shelf item without preparation, only in an occupied kitchen', () => {
    const home = freshHome()
    const kitchen = homeReducer(home, { type: 'room', room: 'kitchen' }, 'mochi')
    for (const snack of SNACKS) {
      const feed = { type: 'feed', snack } as const
      expect(homeReducer(home, feed, 'mochi')).toBe(home)
      expect(homeReducer(kitchen, feed, null)).toBe(kitchen)
      const served = homeReducer(kitchen, feed, 'mochi')
      expect(served).toMatchObject({ snack: null, activity: { kind: 'feed', resident: 'mochi', snack } })
      expect(isHomeState(served)).toBe(true)
    }
  })
})
