import { clipAt } from './accessories'
import { FLOOR_Y, smoothLine, strandPoints } from './hair'
import type { Point } from './hair'
import { hairRoot } from './hairline'
import { HAIR_CENTER_X, HAIR_GROUP_COUNT, HAIR_POINTS, isBald, lengthForReach, MAX_LENGTH, strandReach } from './hairLayout'
import { MAX_CLIPS } from './model'
import type { Clip, ClipKind, HairLengthEdit, Look } from './model'

// One-tap updos. Each one gathers locks of hair to a tie and lays the rest out as a tail, a coil or a plait, by posing
// every strand along that path (see `styleHair`). The hair stays ordinary hair afterwards: it can still be brushed,
// trimmed, curled and colored, and undo takes the whole style off again.
export const HAIRSTYLES = ['loose', 'ponytail', 'low-pony', 'side-pony', 'bubble-pony', 'pigtails', 'bunches', 'bun', 'space-buns', 'half-up', 'braid', 'pigtail-braids', 'crown-braid', 'mohawk'] as const
export type Hairstyle = typeof HAIRSTYLES[number]
export const HAIRSTYLE_LABELS: Record<Hairstyle, string> = {
  loose: 'Long & loose', ponytail: 'High ponytail', 'low-pony': 'Low ponytail', 'side-pony': 'Side pony', 'bubble-pony': 'Bubble pony',
  pigtails: 'Pigtails', bunches: 'Low bunches', bun: 'Top bun', 'space-buns': 'Space buns', 'half-up': 'Half-up bun',
  braid: 'Braid', 'pigtail-braids': 'Braided pigtails', 'crown-braid': 'Crown braid', mohawk: 'Mohawk',
}
// Clips that hold hair up. Styling takes the old ties off and puts the chosen one on at the gather point.
export const HAIR_TIES = ['scrunchie', 'bobble', 'ribbon', 'claw'] as const satisfies readonly ClipKind[]
export type HairTie = typeof HAIR_TIES[number]
export const isHairTie = (kind: ClipKind): kind is HairTie => (HAIR_TIES as readonly ClipKind[]).includes(kind)

// Where the middle of the head is, so hair sweeps around it on the way to a tie instead of straight through it.
const HEAD_CENTER: Point = { x: 250, y: 248 }
// How far out from the head the sweep to a tie bulges, at most; shorter sweeps bulge less. Every sweep lifts at least
// SWEEP_LIFT off the head so hair going round it stays outside the outline.
const SWEEP_BULGE = 24
const SWEEP_LIFT = 9
const SWEEP_SAMPLES = 16
const TAIL_SMOOTHING = 6
// Strands in a tail start tight under the tie and fan out this far by its end.
const TAIL_FAN = 13
const round2 = (value: number) => Math.round(value * 100) / 100

// Stable per strand, so the same style always lands the same way on the same head.
function noise(seed: number): number {
  const value = Math.sin(seed * 78.233) * 43758.5453
  return value - Math.floor(value)
}

function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y)
}

// Which side of the head a strand grows from; the middle column takes turns.
function sideOf(index: number): 'left' | 'right' {
  const group = index % HAIR_GROUP_COUNT
  if (group === 11) return 'left'
  if (group === 12) return 'right'
  if (group < 5) return 'left'
  if (group > 5) return 'right'
  return Math.floor(index / HAIR_GROUP_COUNT) % 2 ? 'right' : 'left'
}

// Angles around the head measured so the chin is the seam: hair sweeping from one side to the other always goes
// over the top, never under the face.
function headAngle(point: Point): number {
  const angle = Math.atan2(point.y - HEAD_CENTER.y, point.x - HEAD_CENTER.x)
  return angle > Math.PI / 2 ? angle - Math.PI * 2 : angle
}

// The hair's way from its root to the tie: around the head, bulging a little out from it so it wraps over the scalp
// and past the ears rather than cutting across the face.
function sweep(root: Point, tie: Point, seed: number): Point[] {
  const from = { angle: headAngle(root), radius: distance(root, HEAD_CENTER) }
  const to = { angle: headAngle(tie), radius: distance(tie, HEAD_CENTER) }
  const turn = to.angle - from.angle
  const around = Math.abs(turn) * (from.radius + to.radius) / 2
  const bulge = SWEEP_LIFT + Math.min(SWEEP_BULGE, around * 0.2) + (noise(seed) - 0.5) * 8
  return Array.from({ length: SWEEP_SAMPLES + 1 }, (_, step) => {
    const t = step / SWEEP_SAMPLES
    const angle = from.angle + turn * t
    const radius = from.radius + (to.radius - from.radius) * t + bulge * Math.sin(t * Math.PI)
    return { x: HEAD_CENTER.x + Math.cos(angle) * radius, y: HEAD_CENTER.y + Math.sin(angle) * radius }
  })
}

// A smooth line through `controls`, with every strand of the bundle pushed a little to its own side so the tail
// reads as a bundle of hair rather than one line. `wave` plaits it: the lateral push swings back and forth.
// `bubbles` puffs it out between ties spaced that far apart along it.
function bundle(controls: readonly Point[], fan: number, wave?: { amplitude: number; wavelength: number; phase: number }, bubbles?: number): Point[] {
  const line = smoothLine(controls, TAIL_SMOOTHING)
  const total = line.reduce((sum, point, step) => step ? sum + distance(line[step - 1], point) : 0, 0) || 1
  let along = 0
  return line.map((point, step) => {
    if (step) along += distance(line[step - 1], point)
    const before = line[Math.max(0, step - 1)]
    const after = line[Math.min(line.length - 1, step + 1)]
    const dx = after.x - before.x
    const dy = after.y - before.y
    const span = Math.hypot(dx, dy) || 1
    const progress = along / total
    const spread = bubbles ? 0.15 + 1.1 * Math.abs(Math.sin(along / bubbles * Math.PI)) : 0.2 + 0.8 * Math.min(1, progress * 1.6)
    const push = fan * spread + (wave ? wave.amplitude * Math.sin(along / wave.wavelength * Math.PI * 2 + wave.phase) : 0)
    return { x: point.x - dy / span * push, y: point.y + dx / span * push }
  })
}

// Points this far along the middle of a tail, for ties partway down it.
function alongTail(controls: readonly Point[], distances: readonly number[]): Point[] {
  const line = smoothLine(controls, TAIL_SMOOTHING)
  const found: Point[] = []
  let along = 0
  for (let step = 1; step < line.length && found.length < distances.length; step++) {
    const gap = distance(line[step - 1], line[step])
    while (found.length < distances.length && along + gap >= distances[found.length]) {
      const t = gap ? (distances[found.length] - along) / gap : 0
      found.push({ x: Math.round(line[step - 1].x + (line[step].x - line[step - 1].x) * t), y: Math.round(line[step - 1].y + (line[step].y - line[step - 1].y) * t) })
    }
    along += gap
  }
  return found
}

// Points around the head at `radius` from `from` to `to` (in radians, clockwise on screen), for a braid worn as a crown.
function arc(radius: number, from: number, to: number): Point[] {
  const steps = Math.max(2, Math.ceil(Math.abs(to - from) / (Math.PI / 18)))
  return Array.from({ length: steps + 1 }, (_, step) => {
    const angle = from + (to - from) * step / steps
    return { x: HEAD_CENTER.x + Math.cos(angle) * radius, y: HEAD_CENTER.y + Math.sin(angle) * radius }
  })
}

// A coil wound around `center`, starting near the middle and winding outward, the way a bun is pinned.
function coil(tie: Point, center: Point, seed: number, size: number): Point[] {
  const start = 3 + noise(seed + 5) * size * 0.35
  const growth = size * (0.045 + noise(seed + 9) * 0.02)
  const phase = noise(seed + 13) * Math.PI * 2
  const points: Point[] = [tie]
  const turns = 2.6 + noise(seed + 17) * 0.8
  for (let angle = 0; angle <= turns * Math.PI * 2; angle += 0.28) {
    const radius = start + growth * angle
    points.push({ x: center.x + Math.cos(angle + phase) * radius, y: center.y + Math.sin(angle + phase) * radius })
  }
  return points
}

interface Lock {
  tie: Point
  tail: Point[]
  // How far the hair goes on past the tie (give or take a little per strand).
  minTail: number
}

interface Plan {
  // The strands this style gathers; the rest are left as they are.
  gathers: (index: number) => boolean
  lock: (index: number, seed: number) => Lock
  // Where the ties go, once the hair is up.
  ties: Point[]
}

const fanOf = (seed: number) => (noise(seed) - 0.5) * 2 * TAIL_FAN
const PONY_TIE: Point = { x: 250, y: 118 }
const BUN_TIE: Point = { x: 250, y: 120 }
const BUN_CENTER: Point = { x: 250, y: 90 }
const SIDE_TIE: Point = { x: 322, y: 196 }
const PIGTAIL_TIES: Record<'left' | 'right', Point> = { left: { x: 170, y: 186 }, right: { x: 330, y: 186 } }
const BUNCH_TIES: Record<'left' | 'right', Point> = { left: { x: 160, y: 266 }, right: { x: 340, y: 266 } }
const SPACE_BUN_TIES: Record<'left' | 'right', Point> = { left: { x: 184, y: 176 }, right: { x: 316, y: 176 } }
const SPACE_BUN_CENTERS: Record<'left' | 'right', Point> = { left: { x: 176, y: 150 }, right: { x: 324, y: 150 } }
const HALF_UP_TIE: Point = { x: 250, y: 128 }
const HALF_UP_CENTER: Point = { x: 250, y: 108 }
const HALF_UP_GROUPS = [3, 4, 5, 6, 7]
// Loose hair comes round the head to beside the ear and hangs from there.
const LOOSE_FROM: Record<'left' | 'right', Point> = { left: { x: 166, y: 244 }, right: { x: 334, y: 244 } }
const BRAID_END: Point = { x: 355, y: 366 }
// The three ropes of a plait take turns crossing over. Winding back and forth uses up hair, so a plait needs
// PLAIT_STRETCH times the length of a straight tail to hang as far.
const PLAIT = { amplitude: 6.5, wavelength: 46 }
const PLAIT_STRETCH = Math.sqrt(1 + (Math.PI * 2 * PLAIT.amplitude / PLAIT.wavelength) ** 2)
const plait = (index: number) => ({ ...PLAIT, phase: (index % 3) * Math.PI * 2 / 3 })
const PONY_TAIL: readonly Point[] = [PONY_TIE, { x: 268, y: 92 }, { x: 304, y: 94 }, { x: 332, y: 128 }, { x: 344, y: 190 }, { x: 346, y: 280 }, { x: 342, y: 400 }, { x: 340, y: 520 }]
const PIGTAIL: readonly Point[] = [PIGTAIL_TIES.right, { x: 346, y: 204 }, { x: 354, y: 250 }, { x: 352, y: 320 }, { x: 346, y: 400 }, { x: 344, y: 520 }]
const LOW_TIE: Point = { x: 316, y: 270 }
const LOW_TAIL: readonly Point[] = [LOW_TIE, { x: 336, y: 292 }, { x: 346, y: 340 }, { x: 344, y: 400 }, { x: 342, y: 520 }]
// A bubble pony is tied again every so far down the tail, puffing out between the ties; the puffs use up a little hair.
const BUBBLE = 68
const BUBBLE_TAIL = BUBBLE * 5
const BRAIDED_PIGTAIL = 180
// A crown braid runs round the head just above the hairline, from wherever each lock joins it to beside the right
// ear, and hangs from there.
const CROWN_RADIUS = 90
const CROWN_END = Math.PI * 1.94
const CROWN_DROP: readonly Point[] = [{ x: 350, y: 262 }, { x: 352, y: 330 }, { x: 346, y: 400 }, { x: 344, y: 520 }]
const CROWN_HANG = 110
// A mohawk stands all the hair up in a crest along the middle of the head.
const MOHAWK_TIE: Point = { x: 250, y: 150 }
const MOHAWK_CREST: readonly Point[] = [MOHAWK_TIE, { x: 250, y: 100 }, { x: 254, y: 50 }, { x: 262, y: 0 }]

const mirror = (points: readonly Point[], side: 'left' | 'right') => side === 'right' ? points : points.map(({ x, y }) => ({ x: 500 - x, y }))

// Hair that hangs down beside the face, over the shoulder.
function hanging(index: number, seed: number): Lock {
  const side = sideOf(index)
  return { tie: LOOSE_FROM[side], minTail: 170, tail: bundle(mirror([LOOSE_FROM.right, { x: 346, y: 270 }, { x: 352, y: 320 }, { x: 350, y: 380 }, { x: 346, y: 450 }, { x: 344, y: 520 }], side), fanOf(seed)) }
}

const PLANS: Record<Hairstyle, Plan> = {
  // Down around the face and over the shoulders, no tie.
  loose: { gathers: () => true, lock: hanging, ties: [] },
  // Swept up to the crown, then the tail fountains over and falls down beside the right ear.
  ponytail: {
    gathers: () => true,
    lock: (_, seed) => ({ tie: PONY_TIE, minTail: 360, tail: bundle(PONY_TAIL, fanOf(seed)) }),
    ties: [PONY_TIE],
  },
  // Gathered low behind the ear and brought forward over the right shoulder.
  'low-pony': {
    gathers: () => true,
    lock: (_, seed) => ({ tie: LOW_TIE, minTail: 180, tail: bundle(LOW_TAIL, fanOf(seed)) }),
    ties: [LOW_TIE],
  },
  // A high ponytail tied again and again down its length, so it puffs out in bubbles between the ties.
  'bubble-pony': {
    gathers: () => true,
    lock: (_, seed) => ({ tie: PONY_TIE, minTail: BUBBLE_TAIL * 1.18, tail: bundle(PONY_TAIL, fanOf(seed) * 1.7, undefined, BUBBLE) }),
    ties: [PONY_TIE, ...alongTail(PONY_TAIL, [BUBBLE, BUBBLE * 2, BUBBLE * 3, BUBBLE * 4])],
  },
  // Combed across the top of the head to one side and tied over the right ear.
  'side-pony': {
    gathers: () => true,
    lock: (_, seed) => ({ tie: SIDE_TIE, minTail: 240, tail: bundle([SIDE_TIE, { x: 342, y: 212 }, { x: 352, y: 262 }, { x: 350, y: 330 }, { x: 344, y: 410 }, { x: 342, y: 520 }], fanOf(seed)) }),
    ties: [SIDE_TIE],
  },
  // Parted down the middle and tied high on either side; each tail hangs down past the ear.
  pigtails: {
    gathers: () => true,
    lock: (index, seed) => {
      const side = sideOf(index)
      return { tie: PIGTAIL_TIES[side], minTail: 240, tail: bundle(mirror(PIGTAIL, side), fanOf(seed)) }
    },
    ties: [PIGTAIL_TIES.left, PIGTAIL_TIES.right],
  },
  // Pigtails plaited down to a second tie on each side.
  'pigtail-braids': {
    gathers: () => true,
    lock: (index, seed) => {
      const side = sideOf(index)
      return { tie: PIGTAIL_TIES[side], minTail: BRAIDED_PIGTAIL * PLAIT_STRETCH, tail: bundle(mirror(PIGTAIL, side), (noise(seed) - 0.5) * 5, plait(index)) }
    },
    ties: [PIGTAIL_TIES.left, PIGTAIL_TIES.right, ...alongTail(PIGTAIL, [BRAIDED_PIGTAIL]).flatMap((end) => [{ x: 500 - end.x, y: end.y }, end])],
  },
  // Plaited round the head like a crown, from wherever each lock joins it to the right ear, where the end hangs down.
  'crown-braid': {
    gathers: () => true,
    lock: (index, seed) => {
      const join = Math.min(CROWN_END - 0.05, headAngle(hairRoot(index)) + Math.PI * 2)
      const ring = arc(CROWN_RADIUS, join, CROWN_END)
      return { tie: ring[0], minTail: ((CROWN_END - join) * CROWN_RADIUS + CROWN_HANG) * PLAIT_STRETCH, tail: bundle([...ring, ...CROWN_DROP], (noise(seed) - 0.5) * 5, plait(index)) }
    },
    ties: [arc(CROWN_RADIUS, CROWN_END, CROWN_END)[0]],
  },
  // Every lock swept to the middle of the head and standing up in a crest.
  mohawk: {
    gathers: () => true,
    lock: (_, seed) => ({ tie: MOHAWK_TIE, minTail: 105, tail: bundle(MOHAWK_CREST, fanOf(seed) * 2.2) }),
    ties: [],
  },
  // Tied low under the ears, with the bunches resting on the shoulders.
  bunches: {
    gathers: () => true,
    lock: (index, seed) => {
      const side = sideOf(index)
      return { tie: BUNCH_TIES[side], minTail: 180, tail: bundle(mirror([BUNCH_TIES.right, { x: 352, y: 286 }, { x: 356, y: 330 }, { x: 350, y: 390 }, { x: 344, y: 450 }, { x: 342, y: 520 }], side), fanOf(seed)) }
    },
    ties: [BUNCH_TIES.left, BUNCH_TIES.right],
  },
  // All the hair wound into one bun on top of the head.
  bun: {
    gathers: () => true,
    lock: (_, seed) => ({ tie: BUN_TIE, minTail: 200, tail: coil(BUN_TIE, BUN_CENTER, seed, 44) }),
    ties: [BUN_TIE],
  },
  // Two little buns, one above each ear.
  'space-buns': {
    gathers: () => true,
    lock: (index, seed) => {
      const side = sideOf(index)
      return { tie: SPACE_BUN_TIES[side], minTail: 115, tail: coil(SPACE_BUN_TIES[side], SPACE_BUN_CENTERS[side], seed, 26) }
    },
    ties: [SPACE_BUN_TIES.left, SPACE_BUN_TIES.right],
  },
  // The hair from the middle of the head twisted into a small bun; the rest hangs loose around the face.
  'half-up': {
    gathers: () => true,
    lock: (index, seed) => HALF_UP_GROUPS.includes(index % HAIR_GROUP_COUNT)
      ? { tie: HALF_UP_TIE, minTail: 110, tail: coil(HALF_UP_TIE, HALF_UP_CENTER, seed, 24) }
      : hanging(index, seed),
    ties: [HALF_UP_TIE],
  },
  // Gathered at the crown and plaited down the right side, with a second tie at the end.
  braid: {
    gathers: () => true,
    lock: (index, seed) => ({
      tie: PONY_TIE, minTail: 330 * PLAIT_STRETCH,
      tail: bundle([PONY_TIE, { x: 274, y: 96 }, { x: 316, y: 104 }, { x: 346, y: 146 }, { x: 358, y: 220 }, { x: 360, y: 300 }, { x: 354, y: 400 }, { x: 350, y: 520 }],
        (noise(seed) - 0.5) * 5, { ...PLAIT, phase: (index % 3) * Math.PI * 2 / 3 }),
    }),
    ties: [PONY_TIE, BRAID_END],
  },
}

// The posed strand: its points spaced evenly along `path` for as far as the hair reaches, then straight on in the
// direction the path ended, and along the floor once it gets there.
function alongPath(path: readonly Point[], reach: number): Point[] {
  const distances = [0]
  for (let step = 1; step < path.length; step++) distances.push(distances[step - 1] + distance(path[step - 1], path[step]))
  const total = distances[distances.length - 1]
  const last = path[path.length - 1]
  const before = path[Math.max(0, path.length - 2)]
  const heading = Math.atan2(last.y - before.y, last.x - before.x) || Math.PI / 2
  const outward = last.x >= HAIR_CENTER_X ? 1 : -1
  let cursor = 1
  return Array.from({ length: HAIR_POINTS + 1 }, (_, step) => {
    const along = step / HAIR_POINTS * reach
    if (along <= total) {
      while (cursor < distances.length - 1 && distances[cursor] < along) cursor++
      const span = distances[cursor] - distances[cursor - 1]
      const t = span > 0 ? (along - distances[cursor - 1]) / span : 0
      return { x: path[cursor - 1].x + (path[cursor].x - path[cursor - 1].x) * t, y: path[cursor - 1].y + (path[cursor].y - path[cursor - 1].y) * t }
    }
    const extra = along - total
    const x = last.x + Math.cos(heading) * extra
    const y = last.y + Math.sin(heading) * extra
    // Hair that reaches the floor lies along it, away from the middle.
    if (y <= FLOOR_Y) return { x, y }
    const onFloor = (y - FLOOR_Y) / (Math.sin(heading) || 1)
    return { x: x + outward * onFloor, y: FLOOR_Y }
  })
}

// Poses one strand along `path`: the length the style wants for it and the shape that lays it along the path. The
// style decides the length, like a hairdresser would, so every updo has its own proportions whatever came before.
function posed(look: Look, index: number, path: readonly Point[], tieAlong: number, minTail: number): HairLengthEdit {
  const strand = look.hair[index]
  const reach = Math.min(strandReach(MAX_LENGTH, index), tieAlong + minTail * (0.9 + noise(index * 31 + 7) * 0.2))
  const length = lengthForReach(reach, index)
  const natural = strandPoints({ ...strand, length, shape: undefined }, index)
  const target = alongPath(path, reach)
  const shape = Array.from({ length: HAIR_POINTS * 2 }, (_, slot) => {
    const step = Math.floor(slot / 2) + 1
    return round2(slot % 2 ? target[step].y - natural[step].y : target[step].x - natural[step].x)
  })
  return { index, length, shape }
}

export interface Styled {
  edits: HairLengthEdit[]
  clips: Clip[]
}

// Puts the hair up in `style`, held with `tie` (or nothing, for an updo with no ties showing). Shaved patches have
// nothing to gather and stay shaved.
export function styleHair(look: Look, style: Hairstyle, tie: HairTie | null): Styled {
  const plan = PLANS[style]
  const edits: HairLengthEdit[] = []
  look.hair.forEach((strand, index) => {
    if (isBald(strand.length) || !plan.gathers(index)) return
    const seed = index * 7 + 1
    const { tie: point, tail, minTail } = plan.lock(index, seed)
    const up = sweep(hairRoot(index), point, seed)
    const tieAlong = up.reduce((sum, spot, step) => step ? sum + distance(up[step - 1], spot) : 0, 0)
    edits.push(posed(look, index, [...up, ...tail.slice(1)], tieAlong, minTail))
  })
  if (!edits.length || tie === null) return { edits, clips: look.clips.filter((clip) => !isHairTie(clip.kind)) }
  // The ties clip onto the hair where it is gathered, so they ride along if it is brushed afterwards.
  const styled = { ...look, hair: look.hair.map((strand, index) => {
    const edit = edits.find((candidate) => candidate.index === index)
    return edit ? { ...strand, length: edit.length, shape: edit.shape ?? undefined } : strand
  }) }
  const clips = look.clips.filter((clip) => !isHairTie(clip.kind))
  for (const spot of plan.ties) {
    if (clips.length >= MAX_CLIPS) break
    clips.push(clipAt(styled, tie, spot))
  }
  return { edits, clips }
}

// Changes the ties already in the hair for `tie`, right where they are, or takes them out when `tie` is null. The
// hair itself stays as it is. Nothing happens when there are no ties in.
export function retieHair(look: Look, tie: HairTie | null): Styled | null {
  if (!look.clips.some((clip) => isHairTie(clip.kind))) return null
  const clips = tie === null
    ? look.clips.filter((clip) => !isHairTie(clip.kind))
    : look.clips.map((clip) => isHairTie(clip.kind) && clip.kind !== tie ? { ...clip, kind: tie } : clip)
  return { edits: [], clips }
}

// Lets the hair down again: every lock goes back to hanging the way it grows, keeping its length, color and curl,
// and the ties come out.
export function letHairDown(look: Look): Styled {
  const edits = look.hair.flatMap((strand, index) => isBald(strand.length) || !strand.shape ? [] : [{ index, length: strand.length, shape: null }])
  return { edits, clips: look.clips.filter((clip) => !isHairTie(clip.kind)) }
}
