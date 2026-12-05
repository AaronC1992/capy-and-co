import { afterEach, describe, expect, it, vi } from 'vitest'
import { pickSong, SalonAudio, SOUND_GAPS } from './audio'
import type { RadioSong, Sound } from './audio'

class FakeParam {
  value = 0
  readonly steps: number[] = []
  readonly levels: number[] = []
  setValueAtTime(value: number) { this.steps.push(Math.round(value)); return this }
  linearRampToValueAtTime(value: number) { this.levels.push(value); return this }
  exponentialRampToValueAtTime(value: number) { this.steps.push(Math.round(value)); return this }
  cancelScheduledValues() { return this }
}

class FakeNode {
  connect<T>(node: T) { return node }
  disconnect() {}
}

// Writes down every sound source it starts, with what it sounds like, so a test can hear what was played.
class FakeAudioContext {
  static last: FakeAudioContext
  currentTime = 0
  state: AudioContextState = 'running'
  sampleRate = 100
  destination = new FakeNode()
  started: string[] = []
  gains: { gain: FakeParam }[] = []
  sources: { onended: (() => void) | null; stoppedAt: number | null }[] = []
  constructor() { FakeAudioContext.last = this }
  createGain() {
    const node = Object.assign(new FakeNode(), { gain: new FakeParam() })
    this.gains.push(node)
    return node
  }
  createBiquadFilter() { return Object.assign(new FakeNode(), { type: '', Q: new FakeParam(), frequency: new FakeParam() }) }
  createBuffer(_channels: number, length: number) {
    const data = new Float32Array(length)
    return { getChannelData: () => data }
  }
  createOscillator() {
    const context = this
    return Object.assign(new FakeNode(), {
      type: '',
      frequency: new FakeParam(),
      onended: null,
      start(at: number) { context.started.push(`${this.type} tone ${this.frequency.steps.join('>')} at ${at.toFixed(3)}`) },
      stop() {},
    })
  }
  createBufferSource() {
    const context = this
    let band: { type: string; frequency: FakeParam } | null = null
    const source = Object.assign(new FakeNode(), {
      buffer: null as { song?: string } | null,
      onended: null as (() => void) | null,
      stoppedAt: null as number | null,
      connect<T>(node: T) { band = node as typeof band; return node },
      start(at: number) {
        context.started.push(this.buffer?.song ? `song ${this.buffer.song} at ${at.toFixed(3)}` : `${band?.type} noise ${band?.frequency.steps.join('>')} at ${at.toFixed(3)}`)
      },
      stop(at: number) { this.stoppedAt = at },
    })
    this.sources.push(source)
    return source
  }
  // A decoded song remembers which file it came from.
  async decodeAudioData(data: ArrayBuffer) { return { song: new TextDecoder().decode(data) } }
  async resume() { this.state = 'running' }
  async close() { this.state = 'closed' }
}

const SOUNDS = Object.keys(SOUND_GAPS) as Sound[]
const SONGS: RadioSong[] = [{ url: 'ukulele.mp3', gain: 0.5 }, { url: 'swing.mp3', gain: 0.25 }, { url: 'disco.mp3', gain: 0.4 }]
const songOf = (started: string) => SONGS.find(song => started.startsWith(`song ${song.url} `))

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('salon sounds', () => {
  it('gives every tool and every other moment a sound of its own', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const audio = new SalonAudio()
    const heard = new Map<Sound, string>()
    for (const sound of SOUNDS) {
      await audio.play(sound)
      const context = FakeAudioContext.last
      heard.set(sound, context.started.splice(0).join(' + '))
    }
    for (const sound of SOUNDS) expect(heard.get(sound), sound).not.toBe('')
    expect(new Set(heard.values()).size).toBe(SOUNDS.length)
    expect(heard.get('snip')).toContain('highpass noise')
    expect(heard.get('blower')).toContain('lowpass noise')
  })

  it('spaces out each sound so a held tool does not buzz, without holding up a different sound', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const audio = new SalonAudio()
    await audio.play('blower')
    const context = FakeAudioContext.last
    const whoosh = context.started.length
    expect(whoosh).toBeGreaterThan(0)
    context.currentTime = SOUND_GAPS.blower / 2
    await audio.play('blower')
    expect(context.started).toHaveLength(whoosh)
    await audio.play('pop')
    expect(context.started.length).toBeGreaterThan(whoosh)
    const played = context.started.length
    context.currentTime = SOUND_GAPS.blower
    await audio.play('blower')
    expect(context.started).toHaveLength(played + whoosh)
  })
})

describe('living-room radio', () => {
  it('picks any song to start, then never the one that just played', () => {
    expect(pickSong(5, null, () => 0)).toBe(0)
    expect(pickSong(5, null, () => 0.999)).toBe(4)
    const next = new Set(Array.from({ length: 40 }, (_, step) => pickSong(5, 2, () => step / 40)))
    expect([...next].sort()).toEqual([0, 1, 3, 4])
    expect(pickSong(1, 0, () => 0.7)).toBe(0)
  })

  it('plays a song at its own level, moves on to a different song when it ends, and fades out when turned off', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    const onError = vi.fn()
    const audio = new SalonAudio()
    await audio.startRadio(SONGS, onError)
    const context = FakeAudioContext.last
    expect(context.started).toEqual([expect.stringMatching(/ at 0\.000$/)])
    const first = songOf(context.started[0])
    expect(first).toBeDefined()
    expect(context.gains.at(-1)?.gain.levels).toEqual([first?.gain])

    context.currentTime = 30
    context.sources[0].onended?.()
    await vi.waitFor(() => expect(context.started).toHaveLength(2))
    const second = songOf(context.started[1])
    expect(second).toBeDefined()
    expect(second).not.toBe(first)
    expect(context.started[1]).toMatch(/ at 30\.800$/)
    expect(context.gains.at(-1)?.gain.levels).toEqual([second?.gain])

    context.currentTime = 40
    audio.stopRadio()
    expect(context.gains.at(-1)?.gain.levels.at(-1)).toBe(0)
    expect(context.sources[1].stoppedAt).toBeCloseTo(40.32)
    context.sources[1].onended?.()
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(context.started).toHaveLength(2)
    expect(onError).not.toHaveBeenCalled()
  })

  it('stays quiet when turned off before a song finishes loading, and reports a song that cannot load', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    let finish = (_response: Response) => {}
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(resolve => { finish = resolve })))
    const onError = vi.fn()
    const audio = new SalonAudio()
    const loading = audio.startRadio(SONGS, onError)
    audio.stopRadio()
    finish(new Response('ukulele.mp3'))
    await loading
    expect(FakeAudioContext.last.started).toEqual([])

    vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 404 })))
    await audio.startRadio(SONGS, onError)
    expect(FakeAudioContext.last.started).toEqual([])
    expect(onError).toHaveBeenCalledOnce()
    expect(String(onError.mock.calls[0][0])).toContain('404')
  })

  it('does not count an interrupted load as a played song when choosing the next one', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    vi.spyOn(Math, 'random').mockReturnValue(0)
    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    const onError = vi.fn()
    const audio = new SalonAudio()
    await audio.startRadio(SONGS, onError)
    const context = FakeAudioContext.last
    expect(songOf(context.started[0])).toBe(SONGS[0])

    let finish = (_response: Response) => {}
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(resolve => { finish = resolve })))
    const interrupted = audio.startRadio(SONGS, onError)
    audio.stopRadio()
    finish(new Response(SONGS[1].url))
    await interrupted

    vi.stubGlobal('fetch', vi.fn(async (url: string) => new Response(url)))
    await audio.startRadio(SONGS, onError)
    expect(context.started).toHaveLength(2)
    expect(songOf(context.started[1])).toBe(SONGS[1])
    expect(onError).not.toHaveBeenCalled()
  })

  it('waits for a gesture when autoplay is blocked, but surfaces unexpected audio failures', async () => {
    vi.stubGlobal('AudioContext', FakeAudioContext)
    const audio = new SalonAudio()
    await audio.wake()
    const context = FakeAudioContext.last
    context.state = 'suspended'
    const resume = vi.spyOn(context, 'resume')
    const waiting = vi.spyOn(console, 'info').mockImplementation(() => {})
    const blocked = new DOMException('A gesture is required.', 'NotAllowedError')
    resume.mockRejectedValueOnce(blocked)
    await expect(audio.wake()).resolves.toBeUndefined()
    expect(waiting).toHaveBeenCalledWith('Radio audio is waiting for a tap:', blocked)

    const failed = new Error('Audio device is unavailable.')
    resume.mockRejectedValueOnce(failed)
    await expect(audio.wake()).rejects.toBe(failed)
    await audio.wake()
    expect(context.state).toBe('running')

    const onError = vi.fn()
    await audio.startRadio([], onError)
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'The radio has no songs to play.' }))
  })
})
