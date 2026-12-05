import { hitHairStroke, nearestHair, strandPoints } from './hair'
import type { HairSample, Point } from './hair'
import { addShape, isBald, roundShape } from './hairLayout'
import type { HairShape } from './hairLayout'
import { HairBlower } from './hairBlower'
import { HairCurler } from './hairCurl'
import { BRUSH_RADIUS } from './hairBrush'
import { COMB_RADIUS, HairComb } from './hairComb'
import { HairMotion } from './hairMotion'
import { CUT_REACH, cutHairStroke, HairGrowth } from './hairEditing'
import { HairSprayer, SPRAY_RADIUS } from './hairSprayer'
import { sprayStroke, sprayTargets } from './colorSpray'
import type { HairAirEdit, HairCurlEdit, HairLengthEdit, HairPoseEdit, HairSprayEdit, Look } from './model'

export type ShelfHairTool = 'soap' | 'curl' | 'blower' | 'wash' | 'grow' | 'brush' | 'comb' | 'snip' | 'color'
export type ShelfEdit = { tool: 'soap'; strands: number[] } | { tool: 'curl'; edits: HairCurlEdit[] }
  | { tool: 'blower' | 'wash'; edits: HairAirEdit[] } | { tool: 'grow' | 'snip'; edits: HairLengthEdit[] }
  | { tool: 'brush' | 'comb'; locks: HairPoseEdit[] } | { tool: 'color'; edits: HairSprayEdit[] }
export const TOOL_REACH = { soap: 24, curl: 30, blower: 80, wash: SPRAY_RADIUS * 1.6, grow: 28,
  brush: BRUSH_RADIUS, comb: COMB_RADIUS, snip: CUT_REACH, color: 46 }

// One continuous contact with one friend. Restarting on re-entry avoids curling or soaping
// an imaginary stroke across the locks the player lifted the tool over.
export class ShelfHairStroke {
  readonly tool: ShelfHairTool
  readonly base: Look
  // The color of the spray can; only the color tool uses it.
  private readonly paint: string
  private paintTargets?: Point[][]
  private samples: HairSample[]
  private sampledHair: Look['hair']
  private spray?: HairSprayer
  private curler?: HairCurler
  private growth?: HairGrowth
  private motion?: HairMotion
  private comb?: HairComb
  private motionTime = 0
  private probe?: Point
  private from?: Point
  dryer?: HairBlower
  flutter?: (HairShape | undefined)[]
  private last?: Point
  private poses = new Map<number, HairShape>()

  constructor(tool: ShelfHairTool, base: Look, at: Point, now: number, paint = '') {
    this.tool = tool
    this.base = base
    this.paint = paint
    this.sampledHair = base.hair
    if (tool === 'wash') this.spray = new HairSprayer(base, at, now)
    // Grow also reaches the roots, so shaved scalp can be held and regrown.
    this.samples = this.spray ? [] : base.hair.map((strand, i) => ({
      base: tool === 'grow' ? strandPoints(strand, i) : isBald(strand.length) ? [] : strandPoints(strand, i).slice(1),
    }))
  }

  nearest(at: Point, look: Look) {
    // Length edits move the locks themselves; old tips must not keep a tool in contact.
    if ((this.tool === 'grow' || this.tool === 'snip') && look.hair !== this.sampledHair) {
      this.samples = look.hair.map((strand, i) => strand === this.sampledHair[i]
        ? this.samples[i] : { base: this.tool === 'grow' ? strandPoints(strand, i)
          : isBald(strand.length) ? [] : strandPoints(strand, i).slice(1) })
      this.sampledHair = look.hair
    }
    const reach = TOOL_REACH[this.tool]
    this.from = this.probe ?? at
    this.probe = at
    const swept = this.tool === 'brush' || this.tool === 'comb' || this.tool === 'snip'
    return this.spray ? this.spray.nearestHair(at, reach) : nearestHair(this.samples, at, reach, swept ? this.from : at)
  }

  work(look: Look, at: Point, rest: Point, now: number, reducedMotion: boolean): ShelfEdit | null {
    const previous = this.last
    this.last = this.tool === 'grow' || this.tool === 'snip' ? at : rest
    if (this.tool === 'soap') {
      if (previous === rest) return null
      const strands = hitHairStroke(look, previous ?? rest, rest).filter(i => !look.hair[i].soapy || look.hair[i].wetness !== 1)
      return strands.length ? { tool: 'soap', strands } : null
    }
    if (this.tool === 'color') {
      if (previous === rest) return null
      // The mist lands where the can is aimed, and sweeping the can along the hair paints a band.
      this.paintTargets ??= sprayTargets(look)
      const edits = sprayStroke(look, this.paintTargets, previous ?? rest, rest, this.paint)
      return edits.length ? { tool: 'color', edits } : null
    }
    if (this.tool === 'grow') {
      this.growth ??= new HairGrowth(look, rest, now)
      const stationary = previous?.x === at.x && previous?.y === at.y
      const edits = stationary ? this.growth.hold(look, now) : this.growth.move(look, rest, now)
      return edits.length ? { tool: 'grow', edits } : null
    }
    if (this.tool === 'snip') {
      if (previous?.x === at.x && previous?.y === at.y) return null
      const edits = cutHairStroke(look, this.from ?? at, at)
      return edits.length ? { tool: 'snip', edits } : null
    }
    if (this.tool === 'brush' || this.tool === 'comb') {
      this.motion ??= new HairMotion()
      let taken: number[]
      if (this.tool === 'brush') taken = this.motion.drag(this.base, this.from ?? at, at)
      else {
        this.comb ??= new HairComb(this.from ?? at)
        taken = this.comb.move(this.base, at, this.motion.offsets())
        this.motion.comb(this.comb.poses())
      }
      this.motion.step((now - this.motionTime) / 1000, reducedMotion)
      this.motionTime = now
      const drawn = this.motion.offsets()
      const locks = new Map<number, HairPoseEdit>(taken.filter(index => look.hair[index].curl > 0)
        .map(index => [index, { index, flow: look.hair[index].flow }]))
      this.flutter = []
      for (const index of this.motion.heldStrands()) {
        const target = roundShape(this.motion.target(index)), strand = look.hair[index]
        const shape = addShape(this.base.hair[index].shape, target) ?? null
        this.samples[index].pose = target
        this.flutter[index] = target.map((value, slot) => (drawn[index]?.[slot] ?? 0) - value)
        if (shape === (strand.shape ?? null) || shape?.every((value, slot) => value === strand.shape?.[slot])) continue
        locks.set(index, { index, flow: strand.flow, shape })
      }
      return locks.size ? { tool: this.tool, locks: [...locks.values()] } : null
    }
    if (this.tool === 'curl') {
      this.curler ??= new HairCurler(look, rest, now)
      const edits = this.curler.move(look, rest, now)
      return edits.length ? { tool: 'curl', edits } : null
    }
    if (this.tool === 'blower') {
      this.dryer ??= new HairBlower(this.base, at, now, reducedMotion, rest)
      const edits = new Map(this.dryer.move(look, at, now).map(edit => [edit.index, edit]))
      const moving = new Map(this.dryer.poses().map(pose => [pose.index, pose.offsets]))
      this.flutter = []
      for (const { index, offsets } of this.dryer.settled()) {
        const drawn = moving.get(index)
        this.samples[index].pose = drawn ?? offsets
        if (drawn) this.flutter[index] = drawn.map((v, i) => v - offsets[i])
        edits.set(index, { ...edits.get(index), index, shape: addShape(this.base.hair[index].shape, offsets) ?? null })
      }
      return edits.size ? { tool: 'blower', edits: [...edits.values()] } : null
    }
    const spray = this.spray!
    const edits = new Map((previous === rest ? spray.hold(now) : spray.move(rest, now)).map(edit => [edit.index, edit]))
    for (const { index, offsets } of spray.poses()) {
      if (this.poses.get(index) === offsets) continue
      this.poses.set(index, offsets)
      edits.set(index, { ...edits.get(index), index, shape: addShape(this.base.hair[index].shape, offsets) ?? null })
    }
    return edits.size ? { tool: 'wash', edits: [...edits.values()] } : null
  }
}
