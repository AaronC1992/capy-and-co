import { hitHair, hitHairStroke } from './hair'
import type { Point } from './hair'
import type { HairCrimpEdit, HairCurlEdit, Look, Strand } from './model'

// How much curlier held hair gets every second: two seconds on the same spot goes from straight to tight ringlets.
export const CURL_PER_SECOND = 0.5
// The crimping iron presses its zigzags in at the same pace.
export const CRIMP_PER_SECOND = 0.5

// A heated tool is a hold: the longer the finger stays on a lock of hair, the more texture it gets, and dragging
// textures whatever the finger passes over. The locks under the finger keep going while it holds still.
abstract class HeatedTool<Edit> {
  private last: Point
  private lastTime: number
  private targets: number[]
  private active = true
  private readonly perSecond: number

  constructor(look: Look, point: Point, now: number, perSecond: number) {
    this.last = { x: point.x, y: point.y }
    this.lastTime = now
    this.targets = hitHair(look, point)
    this.perSecond = perSecond
  }

  // How much of this tool's texture the strand has, and the edit that gives it more.
  protected abstract amount(strand: Strand): number
  protected abstract edit(index: number, amount: number): Edit

  private advance(look: Look, targets: number[], now: number): Edit[] {
    const seconds = Math.max(0, Math.min((now - this.lastTime) / 1000, 0.05))
    this.lastTime = Math.max(this.lastTime, now)
    if (!this.active || seconds === 0) return []
    return targets.flatMap((index) => {
      const before = this.amount(look.hair[index])
      const after = Math.min(1, before + this.perSecond * seconds)
      return after > before ? [this.edit(index, after)] : []
    })
  }

  move(look: Look, point: Point, now: number): Edit[] {
    if (point.x === this.last.x && point.y === this.last.y) return this.hold(look, now)
    const edits = this.advance(look, hitHairStroke(look, this.last, point), now)
    // Retain only this area's locks for holding, not every lock crossed earlier.
    this.targets = hitHair(look, point)
    this.last = { x: point.x, y: point.y }
    return edits
  }

  hold(look: Look, now: number): Edit[] {
    return this.advance(look, this.targets, now)
  }

  // Whether holding on would still change anything: some lock under the finger is not at full texture yet.
  canCurl(look: Look): boolean {
    return this.active && this.targets.some((index) => this.amount(look.hair[index]) < 1)
  }

  stop() {
    this.active = false
    this.targets = []
  }
}

export class HairCurler extends HeatedTool<HairCurlEdit> {
  constructor(look: Look, point: Point, now: number) {
    super(look, point, now, CURL_PER_SECOND)
  }
  protected amount(strand: Strand): number { return strand.curl }
  protected edit(index: number, curl: number): HairCurlEdit { return { index, curl } }
}

export class HairCrimper extends HeatedTool<HairCrimpEdit> {
  constructor(look: Look, point: Point, now: number) {
    super(look, point, now, CRIMP_PER_SECOND)
  }
  protected amount(strand: Strand): number { return strand.crimp ?? 0 }
  protected edit(index: number, crimp: number): HairCrimpEdit { return { index, crimp } }
}
