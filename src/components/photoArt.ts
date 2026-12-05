import { SCENE } from '../game/photoBooth'

export const W = SCENE.width
export const H = SCENE.height
export const HEART = 'M0 16C-26-2-19-26 0-10 19-26 26-2 0 16Z'
export const TWINKLE = 'M0-6C.8-1.6 1.6-.8 6 0 1.6.8.8 1.6 0 6-.8 1.6-1.6.8-6 0-1.6-.8-.8-1.6 0-6Z'
export const CLOUD = 'M-34 12a14 14 0 0 1 2-27 20 20 0 0 1 36-8 16 16 0 0 1 30 11 12 12 0 0 1 0 24Z'
export const PETALS = [0, 72, 144, 216, 288]
export const PAW = 'M0 5c-6 0-9 5-8 8s5 2 8 2 7 1 8-2-2-8-8-8ZM-10-2a3.4 4.4 0 1 0 .1 0ZM-3.5-8a3.4 4.4 0 1 0 .1 0ZM3.5-8a3.4 4.4 0 1 0 .1 0ZM10-2a3.4 4.4 0 1 0 .1 0Z'
export const across = (count: number, from: number, to: number) => Array.from({ length: count }, (_, step) => from + (to - from) * step / (count - 1))
// Points around the edge of the picture, `inset` in from the side, `count` along the long sides.
export function borderPoints(inset: number, along: number, sides: number): [number, number][] {
  return [
    ...across(along, inset, W - inset).flatMap((x): [number, number][] => [[x, inset], [x, H - inset]]),
    ...across(sides, inset, H - inset).slice(1, -1).flatMap((y): [number, number][] => [[inset, y], [W - inset, y]]),
  ]
}
