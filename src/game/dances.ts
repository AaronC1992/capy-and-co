import { mapCharacters } from './model'
import type { CharacterId } from './model'

export const DANCES = ['sway', 'bounce', 'twirl', 'shimmy', 'side-step', 'groove'] as const
export type DanceId = typeof DANCES[number]

function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let mixed = Math.imul(state ^ (state >>> 15), state | 1)
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61)
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

// Every friend gets a different move out of a fresh shuffle, so each time the radio comes on the room breaks into a new
// mix. The seed makes the mix repeatable, so a friend keeps their dance for the whole song.
export function danceAssignments(seed: number): Record<CharacterId, DanceId> {
  const next = random(seed)
  const moves: DanceId[] = [...DANCES]
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1))
    ;[moves[i], moves[j]] = [moves[j], moves[i]]
  }
  return mapCharacters((_, i) => moves[i % moves.length])
}

export function newDanceSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff)
}
