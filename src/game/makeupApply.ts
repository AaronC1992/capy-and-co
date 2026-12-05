import type { Point } from './hair'
import type { Look, MakeupSlot } from './model'

// Makeup goes on a friend's face while the tool is held against it, and the remover pad wipes off whatever it touches.
export type MakeupJob = { kind: 'apply'; slot: MakeupSlot; item: string } | { kind: 'remove' }
export interface MakeupChange { slot: MakeupSlot; item: string }
export interface MakeupAim { slot: MakeupSlot; distance: number }

interface Zone { x: number; y: number; reach: number }
// Where each kind of makeup goes on the 500 x 520 picture of a friend, with how far from the middle the tool still counts as touching.
export const FACE_ZONES: Record<MakeupSlot, readonly Zone[]> = {
  lashes: [{ x: 198, y: 256, reach: 30 }, { x: 302, y: 256, reach: 30 }],
  eyeshadow: [{ x: 198, y: 250, reach: 32 }, { x: 302, y: 250, reach: 32 }],
  blush: [{ x: 174, y: 288, reach: 34 }, { x: 326, y: 288, reach: 34 }],
  lipstick: [{ x: 250, y: 322, reach: 30 }],
}
const SLOTS = Object.keys(FACE_ZONES) as MakeupSlot[]

// How long the tool has to stay on the face, and how long it can slip off before the job starts over.
export const MAKEUP_TIME = 700
const GRACE = 250
// A stalled frame must not count as a long touch.
const LONGEST_STEP = 100

function needsWork(job: MakeupJob, slot: MakeupSlot, look: Look) {
  if (job.kind === 'remove') return look[slot] !== 'none'
  return job.slot === slot && look[slot] !== job.item
}

// What pressing Enter on the tool does without a hand to hold it there: the whole job for makeup, or one slot's worth of wiping per press
// (so one press is one undo).
export function directChange(job: MakeupJob, look: Look): MakeupChange | null {
  const slot = SLOTS.find(slot => needsWork(job, slot, look))
  return slot ? { slot, item: job.kind === 'apply' ? job.item : 'none' } : null
}

// One continuous touch of the tool on one friend. Lifting it away restarts the job, so makeup is earned by holding the tool there.
export class MakeupStroke {
  readonly job: MakeupJob
  private slot: MakeupSlot | null = null
  private held = 0
  private away = 0
  private last: number

  constructor(job: MakeupJob, now: number) {
    this.job = job
    this.last = now
  }

  // The spot of the face the tool is on, if there is anything left to do there.
  aim(at: Point, look: Look): MakeupAim | null {
    let best: MakeupAim | null = null
    for (const slot of SLOTS) {
      if (!needsWork(this.job, slot, look)) continue
      for (const zone of FACE_ZONES[slot]) {
        const distance = Math.hypot(at.x - zone.x, at.y - zone.y)
        if (distance <= zone.reach && (!best || distance < best.distance)) best = { slot, distance }
      }
    }
    return best
  }

  // `progress` is how much of the job is done, from 0 to 1; `change` comes once, when it is finished.
  hold(aim: MakeupAim | null, now: number): { progress: number; change?: MakeupChange } {
    const elapsed = Math.min(Math.max(now - this.last, 0), LONGEST_STEP)
    this.last = now
    if (!aim) {
      this.away += elapsed
      if (this.away >= GRACE) { this.held = 0; this.slot = null }
      return { progress: this.held / MAKEUP_TIME }
    }
    this.away = 0
    if (aim.slot !== this.slot) { this.slot = aim.slot; this.held = 0 }
    this.held += elapsed
    if (this.held < MAKEUP_TIME) return { progress: this.held / MAKEUP_TIME }
    this.held = 0
    return { progress: 0, change: { slot: aim.slot, item: this.job.kind === 'apply' ? this.job.item : 'none' } }
  }
}
