import { CHARACTERS } from './model'
import type { CharacterId } from './model'
import type { Point } from './hair'

export const BACKGROUNDS = [
  'studio', 'beach', 'stars', 'garden', 'rainbow', 'party', 'sunset', 'forest', 'snow',
  'space', 'underwater', 'autumn', 'cafe', 'springs', 'stage', 'candy', 'city', 'fireside',
] as const
export const FRAMES = ['none', 'polaroid', 'hearts', 'flowers', 'gold', 'film', 'stars', 'scallop', 'paws'] as const
// The faces a capybara can pull for the camera.
export const FACES = ['calm', 'happy', 'giggle', 'surprised'] as const
export const STICKER_KINDS = [
  'heart', 'star', 'sparkle', 'flower', 'rainbow', 'cloud', 'balloon', 'paw',
  'crown', 'partyhat', 'sunglasses', 'bow', 'butterfly', 'moon', 'sun', 'note',
  'icecream', 'cupcake', 'yuzu', 'leaf', 'bubbles', 'burst',
] as const
// Looks laid over the whole picture, and sparkly things drifting across it.
export const FILTERS = ['none', 'warm', 'cool', 'vintage', 'mono', 'sepia', 'vivid', 'dreamy', 'rose'] as const
export const EFFECTS = ['none', 'vignette', 'sunbeams', 'bokeh', 'snowfall', 'petals', 'glitter'] as const
export const CAPTION_STYLES = ['script', 'banner', 'bold', 'pill'] as const
export type Background = typeof BACKGROUNDS[number]
export type Frame = typeof FRAMES[number]
export type Face = typeof FACES[number]
export type StickerKind = typeof STICKER_KINDS[number]
export type Filter = typeof FILTERS[number]
export type Effect = typeof EFFECTS[number]
export type CaptionStyle = typeof CAPTION_STYLES[number]
// Stickers can be made bigger or smaller, turned, and flipped; stickers from before just sit as they are.
export interface Sticker { kind: StickerKind; x: number; y: number; size?: number; turn?: number; flip?: boolean }
// A friend in the picture. Their own face wins over the scene's.
export interface Member { id: CharacterId; face?: Face }
// Pictures from before group photos, filters and captions leave those parts out.
export interface Scene {
  background: Background
  frame: Frame
  face: Face
  stickers: Sticker[]
  filter?: Filter
  effect?: Effect
  caption?: string
  captionStyle?: CaptionStyle
  cast?: Member[]
}
// Where a friend stands in the picture and how big they are.
export interface Seat { x: number; scale: number }

export const SCENE = { width: 400, height: 460 } as const
export const MAX_STICKERS = 24
export const MAX_CAST = 3
export const MAX_CAPTION = 24
export const STICKER_SIZE = { min: 0.5, max: 2.6 } as const
// How close a finger has to be to a sticker to pick it up.
export const STICKER_REACH = 26
// The seats for a group of one, two or three friends, left to right.
export const SEATS: readonly (readonly Seat[])[] = [
  [{ x: 200, scale: 1 }],
  [{ x: 116, scale: 0.74 }, { x: 284, scale: 0.74 }],
  [{ x: 76, scale: 0.6 }, { x: 200, scale: 0.68 }, { x: 324, scale: 0.6 }],
]
// How photos taken before the photo booth look: the friend's own color and a plain smile.
export const PLAIN_SCENE: Scene = { background: 'studio', frame: 'none', face: 'calm', stickers: [] }
// Spots around the capybara, tried in turn when a sticker is added without saying where.
const NICE_SPOTS: readonly Point[] = [
  { x: 62, y: 62 }, { x: 338, y: 62 }, { x: 48, y: 196 }, { x: 352, y: 196 }, { x: 200, y: 40 },
  { x: 58, y: 330 }, { x: 342, y: 330 }, { x: 124, y: 112 }, { x: 276, y: 112 }, { x: 200, y: 428 },
  { x: 30, y: 120 }, { x: 370, y: 120 }, { x: 30, y: 270 }, { x: 370, y: 270 }, { x: 100, y: 40 },
  { x: 300, y: 40 }, { x: 30, y: 400 }, { x: 370, y: 400 }, { x: 110, y: 432 }, { x: 290, y: 432 },
  { x: 30, y: 40 }, { x: 370, y: 40 }, { x: 130, y: 360 }, { x: 270, y: 360 },
]
const round1 = (value: number) => Math.round(value * 10) / 10
const round2 = (value: number) => Math.round(value * 100) / 100
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))

export function freshScene(): Scene {
  return { background: 'studio', frame: 'none', face: 'happy', stickers: [] }
}

export function isOnPicture(point: Point): boolean {
  return point.x >= 0 && point.x <= SCENE.width && point.y >= 0 && point.y <= SCENE.height
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isOneOf<T extends string>(options: readonly T[], value: unknown): value is T {
  return options.some((option) => option === value)
}

function isSticker(value: unknown): value is Sticker {
  return isRecord(value) && isOneOf(STICKER_KINDS, value.kind)
    && typeof value.x === 'number' && typeof value.y === 'number' && isOnPicture({ x: value.x, y: value.y })
    && (value.size === undefined || (typeof value.size === 'number' && value.size >= STICKER_SIZE.min && value.size <= STICKER_SIZE.max))
    && (value.turn === undefined || (typeof value.turn === 'number' && value.turn >= 0 && value.turn < 360))
    && (value.flip === undefined || typeof value.flip === 'boolean')
}

function isMember(value: unknown): value is Member {
  return isRecord(value) && CHARACTERS.some(({ id }) => id === value.id) && (value.face === undefined || isOneOf(FACES, value.face))
}

function isCast(value: unknown): value is Member[] {
  return Array.isArray(value) && value.length >= 1 && value.length <= MAX_CAST && value.every(isMember)
    && new Set(value.map((member) => member.id)).size === value.length
}

export function isScene(value: unknown): value is Scene {
  return isRecord(value) && isOneOf(BACKGROUNDS, value.background) && isOneOf(FRAMES, value.frame) && isOneOf(FACES, value.face)
    && Array.isArray(value.stickers) && value.stickers.length <= MAX_STICKERS && value.stickers.every(isSticker)
    && (value.filter === undefined || isOneOf(FILTERS, value.filter))
    && (value.effect === undefined || isOneOf(EFFECTS, value.effect))
    && (value.captionStyle === undefined || isOneOf(CAPTION_STYLES, value.captionStyle))
    && (value.caption === undefined || (typeof value.caption === 'string' && value.caption.length <= MAX_CAPTION))
    && (value.cast === undefined || isCast(value.cast))
}

export function nextStickerSpot(stickers: readonly Sticker[]): Point {
  const free = NICE_SPOTS.find((spot) => stickers.every((sticker) => Math.hypot(sticker.x - spot.x, sticker.y - spot.y) > STICKER_REACH))
  if (free) return free
  const spot = NICE_SPOTS[stickers.length % NICE_SPOTS.length]
  return { x: spot.x + 14, y: spot.y + 14 }
}

// Big stickers are easy to hit, and small ones never get smaller than a fingertip.
export const stickerReach = (sticker: Sticker) => Math.max(18, STICKER_REACH * (sticker.size ?? 1))

// The top sticker under `point`, or -1 when there is none.
export function stickerAt(stickers: readonly Sticker[], point: Point): number {
  for (let index = stickers.length - 1; index >= 0; index--) {
    if (Math.hypot(stickers[index].x - point.x, stickers[index].y - point.y) <= stickerReach(stickers[index])) return index
  }
  return -1
}

export function placeSticker(scene: Scene, kind: StickerKind, point: Point): Scene {
  if (scene.stickers.length >= MAX_STICKERS) return scene
  const sticker = { kind, x: round1(clamp(point.x, 0, SCENE.width)), y: round1(clamp(point.y, 0, SCENE.height)) }
  return { ...scene, stickers: [...scene.stickers, sticker] }
}

// Letting go of a dragged sticker moves it there, or peels it off if it was dragged off the picture.
export function dropSticker(scene: Scene, index: number, point: Point): Scene {
  if (!isOnPicture(point)) return removeSticker(scene, index)
  return changeSticker(scene, index, (sticker) => ({ ...sticker, x: round1(point.x), y: round1(point.y) }))
}

function changeSticker(scene: Scene, index: number, change: (sticker: Sticker) => Sticker): Scene {
  if (!scene.stickers[index]) return scene
  return { ...scene, stickers: scene.stickers.map((sticker, other) => other === index ? change(sticker) : sticker) }
}

export function removeSticker(scene: Scene, index: number): Scene {
  return { ...scene, stickers: scene.stickers.filter((_, other) => other !== index) }
}

// `factor` is how many times bigger the sticker becomes, kept between a speck and a poster.
export function resizeSticker(scene: Scene, index: number, factor: number): Scene {
  return changeSticker(scene, index, (sticker) => ({ ...sticker, size: round2(clamp((sticker.size ?? 1) * factor, STICKER_SIZE.min, STICKER_SIZE.max)) }))
}

export function turnSticker(scene: Scene, index: number, degrees: number): Scene {
  return changeSticker(scene, index, (sticker) => ({ ...sticker, turn: (((sticker.turn ?? 0) + degrees) % 360 + 360) % 360 }))
}

export function flipSticker(scene: Scene, index: number): Scene {
  return changeSticker(scene, index, (sticker) => ({ ...sticker, flip: !sticker.flip }))
}

// Moves a sticker in front of the others. It is the last one afterwards.
export function raiseSticker(scene: Scene, index: number): Scene {
  const sticker = scene.stickers[index]
  if (!sticker) return scene
  return { ...scene, stickers: [...scene.stickers.filter((_, other) => other !== index), sticker] }
}

// The friends in the picture, one at least. Pictures from before group photos have just the one.
export const castOf = (scene: Scene, fallback: CharacterId): readonly Member[] => scene.cast ?? [{ id: fallback }]

export function seatsFor(count: number): readonly Seat[] {
  return SEATS[clamp(count, 1, MAX_CAST) - 1]
}

// Brings a friend into the picture, or sends them out of it. There is always somebody left, and room for three.
export function toggleCast(scene: Scene, id: CharacterId, fallback: CharacterId): Scene {
  const cast = castOf(scene, fallback)
  if (cast.some((member) => member.id === id)) return cast.length === 1 ? scene : { ...scene, cast: cast.filter((member) => member.id !== id) }
  return cast.length >= MAX_CAST ? scene : { ...scene, cast: [...cast, { id }] }
}

// Everyone steps one place along, so the friend on the left walks round to the right.
export function rotateCast(scene: Scene, fallback: CharacterId): Scene {
  const cast = castOf(scene, fallback)
  return cast.length < 2 ? scene : { ...scene, cast: [...cast.slice(1), cast[0]] }
}

// With nobody named, the face goes to the whole group; otherwise only that friend pulls it.
export function setFace(scene: Scene, face: Face, fallback: CharacterId, id?: CharacterId): Scene {
  if (!id) return scene.cast ? { ...scene, face, cast: scene.cast.map((member) => ({ id: member.id })) } : { ...scene, face }
  return { ...scene, cast: castOf(scene, fallback).map((member) => member.id === id ? { id, face } : member) }
}

export function setCaption(scene: Scene, text: string): Scene {
  const next = { ...scene }
  if (text.trim()) next.caption = text.slice(0, MAX_CAPTION)
  else delete next.caption
  return next
}

export function groupName(names: readonly string[]): string {
  if (names.length < 2) return names[0] ?? 'Friend'
  return `${names.slice(0, -1).join(', ')} & ${names[names.length - 1]}`
}

export function photoTitle(names: readonly string[]): string {
  return names.length > 2 ? "The whole crew's good hair day" : `${groupName(names)}'s good hair day`
}
