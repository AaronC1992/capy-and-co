import type { Point } from './hair'

export const PAWS = ['Left fingers', 'Right fingers', 'Left toes', 'Right toes'] as const
export type Paw = typeof PAWS[number]
export const NAIL_COUNT = 14
// Palette order defines the shade codes in saved designs. Append new shades rather than reordering them.
export const POLISHES = {
  Peony: '#e65f97', Cherry: '#c83e49', Coral: '#f37c66', Apricot: '#f5a35b', Honey: '#e6b740', Lemon: '#f8df72',
  Mint: '#90d8bc', Clover: '#5aa27d', Lagoon: '#309da9', Sky: '#80bfed', Cobalt: '#496bcc', Midnight: '#333958',
  Lilac: '#bb9be1', Orchid: '#9552ae', Plum: '#78416d', Cocoa: '#895743', Pearl: '#fff2db', Rose: '#f2b5ba',
} as const
export type Polish = keyof typeof POLISHES
export type NailFinish = Polish | null | { readonly pixels: string }
export type Nails = readonly NailFinish[]
export const freshNails = (): Nails => Array(NAIL_COUNT).fill(null)
export const isPolish = (value: unknown): value is Polish => typeof value === 'string' && Object.hasOwn(POLISHES, value)

// Each half-unit cell holds one palette code. A design stays the same size however often it is painted over.
const SHADES = Object.keys(POLISHES) as Polish[]
export const PLATE = { rx: 17, ry: 20, cy: 1 } as const
const SCALE = 2
const W = PLATE.rx * 2 * SCALE, H = PLATE.ry * 2 * SCALE
const LEFT = -PLATE.rx, TOP = PLATE.cy - PLATE.ry
const EMPTY = '.'.repeat(W * H)
const SURFACE = Array.from({ length: H }, (_, row) => {
  const y = ((row + 0.5) / SCALE - PLATE.ry) / PLATE.ry
  const half = PLATE.rx * SCALE * Math.sqrt(1 - y * y)
  const first = Math.ceil(W / 2 - half - 0.5)
  return { first, end: W - first }
})
const codeFor = (color: Polish | null) => color === null ? '.' : String.fromCharCode(97 + SHADES.indexOf(color))
function solidPixels(color: Polish | null) {
  if (!color) return EMPTY
  const ink = codeFor(color)
  return SURFACE.map(({ first, end }) => '.'.repeat(first) + ink.repeat(end - first) + '.'.repeat(W - end)).join('')
}
function isFinish(value: unknown): value is NailFinish {
  return value === null || isPolish(value) || (typeof value === 'object' && value !== null && 'pixels' in value
    && typeof value.pixels === 'string' && value.pixels.length === W * H && !/[^.a-r]/.test(value.pixels))
}
export const isNails = (value: unknown): value is Nails => Array.isArray(value) && value.length === NAIL_COUNT && value.every(isFinish)
export const BRUSH_SIZES = { Fine: 1.8, Round: 3.5, Broad: 6 } as const

// Coordinates relative to one nail, the same in the close-up and on the character. The swept circle connects
// samples even on a fast swipe, but can change only cells inside the plate.
export function brushNail(finish: NailFinish, from: Point, to: Point, radius: number, color: Polish | null): NailFinish {
  if (finish === color) return finish
  const left = Math.max(0, Math.floor((Math.min(from.x, to.x) - radius - LEFT) * SCALE))
  const right = Math.min(W, Math.ceil((Math.max(from.x, to.x) + radius - LEFT) * SCALE))
  const top = Math.max(0, Math.floor((Math.min(from.y, to.y) - radius - TOP) * SCALE))
  const bottom = Math.min(H, Math.ceil((Math.max(from.y, to.y) + radius - TOP) * SCALE))
  if (left >= right || top >= bottom) return finish
  const pixels = typeof finish === 'object' && finish ? finish.pixels : solidPixels(finish)
  const ink = codeFor(color)
  const dx = to.x - from.x, dy = to.y - from.y, length2 = dx * dx + dy * dy
  let edited: string[] | undefined
  for (let row = top; row < bottom; row++) {
    const y = TOP + (row + 0.5) / SCALE - from.y
    for (let col = Math.max(left, SURFACE[row].first); col < Math.min(right, SURFACE[row].end); col++) {
      const i = row * W + col
      if (pixels[i] === ink) continue
      const x = LEFT + (col + 0.5) / SCALE - from.x
      const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, (x * dx + y * dy) / length2))
      if ((x - t * dx) ** 2 + (y - t * dy) ** 2 > radius ** 2) continue
      edited ??= pixels.split('')
      edited[i] = ink
    }
  }
  if (!edited) return finish
  const result = edited.join('')
  return result === EMPTY ? null : { pixels: result }
}

// One SVG path per visible shade rather than one element per cell. Neighboring same-color cells share a run.
export function polishPaths(pixels: string) {
  const paths = new Map<Polish, string[]>()
  for (let row = 0; row < H; row++) {
    for (const match of pixels.slice(row * W, (row + 1) * W).matchAll(/([a-r])\1*/g)) {
      const color = SHADES[match[1].charCodeAt(0) - 97]
      const runs = paths.get(color) ?? []
      const width = match[0].length / SCALE
      runs.push(`M${LEFT + match.index / SCALE} ${TOP + row / SCALE}h${width}v${1 / SCALE}h-${width}Z`)
      paths.set(color, runs)
    }
  }
  return Array.from(paths, ([color, runs]) => ({ color, path: runs.join('') }))
}

// Coordinates in the paw close-up, left to right as seen by the player. Indices are shared with the full-body art.
export function pawNails(paw: Paw) {
  const fingers = paw.endsWith('fingers')
  const start = paw === 'Left fingers' ? 0 : paw === 'Right fingers' ? 4 : paw === 'Left toes' ? 8 : 11
  const count = fingers ? 4 : 3
  return Array.from({ length: count }, (_, n) => ({
    index: start + n, x: (n - (count - 1) / 2) * 55, y: Math.abs(n - (count - 1) / 2) * 14,
  }))
}
