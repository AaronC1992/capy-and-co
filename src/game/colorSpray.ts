import { COLOR_SPRAY_RADIUS, RAINBOW_COLORS, SPRAY_STEP, spraySlotCount } from './dye'
import { closestPointOnStroke, drawStrand, pointOnLine, strandPoints } from './hair'
import type { HairOffsets, Point } from './hair'
import { isBald, strandReach } from './hairLayout'
import { GLITTER, HEX_COLOR, RAINBOW } from './model'
import type { HairSprayEdit, Look } from './model'

// Spraying doesn't push hair. Sample the displayed pose once per gesture, even for long ringlets.
export function sprayTargets(look: Look, offsets?: HairOffsets): Point[][] {
  return look.hair.map((strand, index) => {
    if (isBald(strand.length)) return []
    const { line } = drawStrand(strand, index, strandPoints(strand, index, offsets?.[index]))
    const reach = strandReach(strand.length, index)
    return Array.from({ length: spraySlotCount(strand.length, index) }, (_, slot) =>
      pointOnLine(line, (slot * SPRAY_STEP + Math.min((slot + 1) * SPRAY_STEP, reach)) / (2 * reach)))
  })
}

export function sprayStroke(look: Look, targets: Point[][], from: Point, to: Point, paint: string): HairSprayEdit[] {
  const edits: HairSprayEdit[] = []
  if (paint !== GLITTER && paint !== RAINBOW && !HEX_COLOR.test(paint)) return edits
  targets.forEach((points, index) => {
    const strand = look.hair[index]
    let spray: (string | null)[] | undefined
    let glitterMask: boolean[] | undefined
    points.forEach((point, slot) => {
      const nearest = closestPointOnStroke(point, from, to)
      // Stagger the outer grains of the mist, without changing coverage when the pointer reports more samples.
      const edge = ((index * 47 + slot * 31) % 101) / 100
      if (Math.hypot(point.x - nearest.x, point.y - nearest.y) > COLOR_SPRAY_RADIUS * (0.75 + 0.25 * edge)) return
      if (paint === GLITTER) {
        if (strand.glitter || strand.glitterMask?.[slot]) return
        glitterMask ??= [...(strand.glitterMask ?? [])]
        while (glitterMask.length < slot) glitterMask.push(false)
        glitterMask[slot] = true
      } else {
        const band = Math.floor((point.x + point.y * 0.6) / 10)
        const n = RAINBOW_COLORS.length
        const color = paint === RAINBOW ? RAINBOW_COLORS[((band % n) + n) % n] : paint
        if (strand.spray?.[slot] === color) return
        spray ??= [...(strand.spray ?? [])]
        while (spray.length < slot) spray.push(null)
        spray[slot] = color
      }
    })
    if (spray) edits.push({ index, spray })
    if (glitterMask) edits.push({ index, glitterMask })
  })
  return edits
}
