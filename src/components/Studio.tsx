import { useCallback, useEffect, useRef, useState } from 'react'
import type { Dispatch, PointerEvent, ReactNode } from 'react'
import type { ClipKind, HairAirEdit, HairCurlEdit, HairLengthEdit, HandTool, Look, SalonAction, WearSlot } from '../game/model'
import { applyHairAir, applyHairCurl, applyHairLengths, applyHairSpray, CHARACTERS, isDressed, MAX_CLIPS, STAGE, wholeHeadStyle } from '../game/model'
import { sprayStroke, sprayTargets } from '../game/colorSpray'
import { canWearAt, clipAt, clipPosition, clipUnder, isWearable, nextClipSpot, wornSpot, wornUnder } from '../game/accessories'
import { hitHairStroke } from '../game/hair'
import type { HairOffsets, Point } from '../game/hair'
import { Capybara } from './Capybara'
import type { BubbleSide, Mood } from './Capybara'
import type { Sound } from '../game/audio'
import { CLIP_LABELS } from './Accessories'
import type { Lifted } from './Accessories'
import { RoomView } from './RoomView'
import type { RoomId, PlushieId, Snack } from '../game/home'
import type { DanceId } from '../game/dances'
import { SoapBubble } from './SoapBubble'
import type { FloatingBubble } from './SoapBubble'
import { Icon } from './Icon'
import { useHairMotion } from './useHairMotion'
import { cutHairStroke, HairGrowth } from '../game/hairEditing'
import { HairBlower } from '../game/hairBlower'
import { HairComb } from '../game/hairComb'
import { HairCurler } from '../game/hairCurl'
import { HairSprayer, sprayJetAt, wholeHeadRinse } from '../game/hairSprayer'
import type { SprayJet } from '../game/hairSprayer'
import { warmHeadShape } from '../game/headShape'
import type { AirJet } from '../game/hairWind'
import { addShape } from '../game/hairLayout'
import type { StrandPose } from '../game/hairLayout'
import { BodyTouch, isFaceSpot, isReaction, REACTION_TIMES, reactionFor, spotAt } from '../game/reactions'
import type { BodySpot, Reaction } from '../game/reactions'
import type { GraphicsQuality } from '../game/performance'
import { useInView } from './usePerformance'

interface Props {
  look: Look
  // Nothing in hand (null) leaves friends free to be dragged around the room.
  tool: HandTool | null
  color: string
  clip: ClipKind | null
  dispatch: Dispatch<SalonAction>
  onStyle: (sound: Sound) => void
  onPutDown: () => void
  canUndo: boolean
  graphics?: GraphicsQuality
  fps?: number
  active?: boolean
  room: RoomId
  dance?: DanceId
  holding?: PlushieId
  hugBeat?: number
  eating?: Snack
  eatBeat?: number
  shampooBeat?: number
  rinsing?: boolean
  shelfFlutter?: HairOffsets
  // Places the friends in the room, drawing the selected one with `picture` (told whether they're being carried and
  // which side of their head has room for a speech bubble).
  renderResidents: (picture: (carried: boolean, bubbleSide: BubbleSide, sleeping: boolean) => ReactNode) => ReactNode
}

export const TOOL_HINTS: Record<HandTool, string> = {
  brush: 'Brush right where you touch! Hair stays where you leave it.',
  comb: 'Trace a path with the comb! The hair lies along your line.',
  snip: 'Drag to cut right where your finger goes. Cut down to the scalp to go bald!',
  grow: 'Hold to grow! Slide to another patch of hair, even bare scalp.',
  curl: 'Hold your finger on the hair. The longer you hold, the curlier it gets!',
  wash: 'Hold and swipe to spray! Wet hair rinses clean and hangs straight down.',
  soap: 'Rub over the locks you want to lather.',
  blower: 'Hold and swipe! The air blows the hair around and makes it flap.',
  color: 'Tap for a spot of color, or drag to spray a streak.',
}

// Water makes the capybara squint; snips are a little surprising.
const TOOL_MOODS: Record<HandTool, Mood> = {
  brush: 'happy',
  comb: 'happy',
  snip: 'surprised',
  grow: 'happy',
  curl: 'happy',
  wash: 'squint',
  soap: 'giggle',
  blower: 'breeze',
  color: 'happy',
}

interface HairGesture {
  id: number
  tool: HandTool
  last: Point
  touched: Set<number>
  started: boolean
  look: Look
  growth: HairGrowth | null
  curler: HairCurler | null
  blower: HairBlower | null
  comb: HairComb | null
  sprayer: HairSprayer | null
  sprayTargets: Point[][] | null
}

// A clip (by its number), or the hat, glasses or headband, being carried by a finger. It only moves if the finger
// really slides, so a tap leaves it be.
interface Carried {
  id: number
  item: number | WearSlot
  from: Point
  // From the finger to where the thing sits, so it doesn't jump under the finger when picked up.
  shift: Point
  moved: boolean
}
const CLIP_SLIDE = 6
// Fingers aren't precise: dropping this close to the trash can still counts as dropping in it.
const TRASH_REACH = 14

const REACTION_SOUNDS: Record<Reaction, Sound> = { 'poked-left': 'poke', 'poked-right': 'poke', sneeze: 'sneeze', boop: 'boing', ticklish: 'giggle' }

// A finger on the capybara that might turn out to be a poke or a tickle. `busy` means the press already put on or
// picked up a clip, or moved something being worn, so lifting it isn't a poke.
interface Feeling {
  id: number
  body: BodyTouch
  busy: boolean
}

export function Studio({ look, tool, color, clip, dispatch, onStyle, onPutDown, canUndo, graphics = 'high', fps = 60, active = true, room, dance, holding, hugBeat, eating, eatBeat = 0, shampooBeat = 0, rinsing, shelfFlutter, renderResidents }: Props) {
  const decorating = room === 'bedroom'
  const stylingHair = room === 'bathroom'
  const panelRef = useRef<HTMLElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const inView = useInView(panelRef)
  const rendering = active && inView
  const svgRef = useRef<SVGSVGElement>(null)
  const trashRef = useRef<HTMLDivElement>(null)
  const gesture = useRef<HairGesture | null>(null)
  const carried = useRef<Carried | null>(null)
  const feeling = useRef<Feeling | null>(null)
  const moves = useRef<{ point: Point; binned: boolean }[]>([])
  const reacting = useRef<{ reaction: Reaction; until: number } | null>(null)
  const [beat, setBeat] = useState(0)
  const [lifted, setLifted] = useState<Lifted | null>(null)
  // Whether the clip, hat, glasses or headband being carried is held over the trash can.
  const [binning, setBinning] = useState(false)
  const { motion, offsets, animate, reset, publish } = useHairMotion(editOnFrame, rendering, fps)
  const [mood, setMood] = useState<Mood>('calm')
  const [dragging, setDragging] = useState(false)
  const [airflow, setAirflow] = useState<AirJet | null>(null)
  const [spray, setSpray] = useState<SprayJet | null>(null)
  const [bubbles, setBubbles] = useState<FloatingBubble[]>([])
  const nextBubbleId = useRef(0)
  const removeBubble = useCallback((id: number) => setBubbles(items => items.filter(item => item.id !== id)), [])
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const friend = CHARACTERS.find((c) => c.id === look.character)!
  const full = look.clips.length >= MAX_CLIPS
  const clipName = clip ? CLIP_LABELS[clip].toLowerCase() : null
  const wearing = `Drag anything ${friend.name} is wearing to move it, or drop it in the trash can to take it off.`
  const hint = decorating
    ? full ? 'That’s a lot of clips! Drag one to the trash can to make room.'
      : clipName ? `Tap anywhere on ${friend.name} to add a ${clipName}. ${wearing}` : `Pick a clip to add some. ${wearing}`
    : !stylingHair ? '' : tool ? TOOL_HINTS[tool] : 'Pick a tool to style the hair.'
  const label = decorating && clipName ? `${friend.name}. ${hint} Press Enter to add a ${clipName}.`
    : stylingHair && tool ? `${friend.name}'s hair. ${hint} Press Enter to apply to all hair.`
      : `${friend.name}. ${hint ? `${hint} ` : ''}Tap to play or press Enter for a belly boop.`
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  useEffect(() => {
    const current = gesture.current
    current?.growth?.stop()
    current?.curler?.stop()
    current?.blower?.stop()
    current?.sprayer?.stop()
    gesture.current = null
    if (current && svgRef.current?.hasPointerCapture(current.id)) svgRef.current.releasePointerCapture(current.id)
    const held = carried.current
    carried.current = null
    if (held && svgRef.current?.hasPointerCapture(held.id)) svgRef.current.releasePointerCapture(held.id)
    feeling.current = null
    moves.current = []
    reset()
    setDragging(false)
    setAirflow(null)
    setSpray(null)
    setLifted(null)
    setBinning(false)
    setBubbles([])
  }, [look.character, tool, decorating, stylingHair, reset])
  // The sprayer measures hair against the head's outline; build it before the first spray so that touch isn't slow.
  useEffect(() => { if (tool === 'wash') warmHeadShape() }, [tool])

  function feel(next: Mood, time = 1000) {
    setMood(next)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setMood('calm'), time)
  }

  // A poke or tickle shows on the capybara's face for a moment, even if styling carries on.
  function reactionPlaying(): Reaction | null {
    const current = reacting.current
    return current && performance.now() < current.until ? current.reaction : null
  }

  // Hair tools pass themselves; clips and clothes just pop.
  function reactToStyling(using: HandTool | null = null) {
    if (!reactionPlaying()) feel(using ? TOOL_MOODS[using] : 'happy')
    onStyle(using ?? 'pop')
  }

  // A sneeze plays out before the next one, and a tickle carries on while the rubbing does; anything else starts over.
  function react(spot: BodySpot, rubbed: boolean) {
    const reaction = reactionFor(spot, rubbed)
    const playing = reactionPlaying()
    if (playing === 'sneeze' && reaction === 'sneeze') return
    if (!(playing === 'ticklish' && reaction === 'ticklish')) setBeat((count) => count + 1)
    reacting.current = { reaction, until: performance.now() + REACTION_TIMES[reaction] }
    feel(reaction, REACTION_TIMES[reaction])
    onStyle(REACTION_SOUNDS[reaction])
  }

  // Ends a finger's poke-or-tickle tracking. Returns the spot it poked, if it was a poke.
  function letGo(id: number, point: Point | null, now: number): BodySpot | null {
    const current = feeling.current
    if (current?.id !== id) return null
    feeling.current = null
    return point && !current.busy ? current.body.lift(point, now) : null
  }

  // A soaked capybara shakes the water off once the spraying stops.
  function shakeOff() {
    feel('shake', 900)
    onStyle('wash')
  }

  function pointFromEvent(event: { clientX: number; clientY: number }): Point | null {
    const svg = svgRef.current
    const matrix = svg?.getScreenCTM()
    if (!svg || !matrix) return null
    const point = svg.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY
    return point.matrixTransform(matrix.inverse())
  }

  function releaseBubbles(point: Point) {
    const matrix = svgRef.current?.getScreenCTM()
    // Bubbles float in the room, so they are placed relative to the whole (panned) room, not its window.
    const box = stageRef.current?.getBoundingClientRect()
    if (!matrix || !box?.width || !box.height) return
    const at = new DOMPoint(point.x, point.y).matrixTransform(matrix)
    const x = (at.x - box.left) * 100 / box.width, y = (at.y - box.top) * 100 / box.height
    const pair = [0, 1].map(() => ({ id: nextBubbleId.current++, x, y }))
    setBubbles(items => items.length >= 8 ? items : [...items, ...pair].slice(0, 8))
  }

  // The drop can select a different friend. Use their live canvas after React has placed it in the room.
  const lastShampoo = useRef(shampooBeat)
  useEffect(() => {
    if (lastShampoo.current === shampooBeat) return
    lastShampoo.current = shampooBeat
    releaseBubbles({ x: STAGE.width / 2, y: 145 })
    feel('giggle')
  }, [shampooBeat])

  // Whether the finger is over the trash can. The can sits outside the picture, so it is measured on the screen.
  function overTrash(event: { clientX: number; clientY: number }): boolean {
    const box = trashRef.current?.getBoundingClientRect()
    if (!box) return false
    return event.clientX > box.left - TRASH_REACH && event.clientX < box.right + TRASH_REACH
      && event.clientY > box.top - TRASH_REACH && event.clientY < box.bottom + TRASH_REACH
  }

  // Touching hair makes the capybara react; only a saved change (`started`) earns an undo step. Held tools keep
  // making their sound while they work; the audio spaces the sounds out.
  function markTouched(current: HairGesture, indices: number[]) {
    const fresh = indices.some((index) => !current.touched.has(index))
    indices.forEach((index) => current.touched.add(index))
    setDragging(true)
    if (fresh) reactToStyling(current.tool)
    else onStyle(current.tool)
  }

  function markEdited(current: HairGesture, indices: number[]) {
    current.started = true
    markTouched(current, indices)
  }

  function changeLengths(current: HairGesture, edits: HairLengthEdit[]): boolean {
    const next = applyHairLengths(current.look, edits)
    if (next === current.look) return false
    dispatch({ type: 'lengths', edits, checkpoint: !current.started })
    current.look = next
    markEdited(current, edits.map(({ index }) => index))
    return true
  }

  function changeCurls(current: HairGesture, edits: HairCurlEdit[]) {
    const next = applyHairCurl(current.look, edits)
    if (next === current.look) return
    dispatch({ type: 'curl', edits, checkpoint: !current.started })
    current.look = next
    markEdited(current, edits.map(({ index }) => index))
  }

  function changeAir(current: HairGesture, edits: HairAirEdit[]) {
    const next = applyHairAir(current.look, edits)
    if (next === current.look) return
    dispatch({ type: 'air', edits, checkpoint: !current.started })
    current.look = next
    markEdited(current, edits.map(({ index }) => index))
  }

  // Sends the pose the air is blowing the hair toward to the springs; flapping comes from that pose
  // changing every frame. Nothing is saved until the finger lifts.
  function blowHair(current: HairGesture, blower: HairBlower) {
    const poses = blower.poses()
    if (!poses.length) return
    motion.current.blow(poses)
    markTouched(current, poses.map(({ index }) => index))
  }

  // The comb takes hold of the hair it touches and lays it along the line the finger draws. Nothing is
  // saved until the finger lifts.
  function combHair(current: HairGesture, comb: HairComb, point: Point) {
    const taken = comb.move(look, point, motion.current.offsets())
    const curly = taken.filter((index) => look.hair[index].curl > 0)
    if (curly.length) {
      // Combing smooths curls out at once.
      dispatch({ type: 'pose', locks: curly.map((index) => ({ index, flow: look.hair[index].flow })), checkpoint: !current.started })
      current.started = true
    }
    if (taken.length) markTouched(current, taken)
    const poses = comb.poses()
    if (!poses.length) return
    motion.current.comb(poses)
    animate()
  }

  // Weighs the hair the spray has soaked down toward the way it hangs. Water takes a moment to pull hair down, so the
  // springs carry it there; nothing is saved until the finger lifts.
  function soakHair(current: HairGesture, sprayer: HairSprayer) {
    const poses = sprayer.poses()
    if (!poses.length) return
    motion.current.soak(poses)
    markTouched(current, poses.map(({ index }) => index))
  }

  // Makes the pose the air or the water left the hair in its resting shape, so it stays that way.
  function keepPose(current: HairGesture, poses: readonly StrandPose[], hold: 'blow' | 'soak') {
    motion.current[hold](poses)
    const edits = motion.current.heldStrands().flatMap((index) => {
      const shift = motion.current.commit(index)
      return shift ? [{ index, shape: addShape(current.look.hair[index].shape, shift) ?? null }] : []
    })
    if (edits.length) dispatch({ type: 'air', edits, checkpoint: !current.started })
  }

  function editOnFrame(now: number): boolean {
    flushMoves()
    const current = gesture.current
    if (!current || current.look.character !== look.character || document.hidden) return false
    if (current.growth && tool === 'grow') {
      changeLengths(current, current.growth.hold(current.look, now))
      return current.growth.canGrow(current.look)
    }
    if (current.curler && tool === 'curl') {
      changeCurls(current, current.curler.hold(current.look, now))
      return current.curler.canCurl(current.look)
    }
    if (current.blower && tool === 'blower') {
      changeAir(current, current.blower.hold(current.look, now))
      blowHair(current, current.blower)
      return current.blower.isBlowing()
    }
    if (current.sprayer && tool === 'wash') {
      changeAir(current, current.sprayer.hold(now))
      soakHair(current, current.sprayer)
      return current.sprayer.isSpraying()
    }
    return false
  }

  function stroke(point: Point) {
    const current = gesture.current
    if (!current) return
    if (current.tool === 'snip') {
      changeLengths(current, cutHairStroke(current.look, current.last, point))
      current.last = point
      return
    }
    if (current.growth) {
      changeLengths(current, current.growth.move(current.look, point, performance.now()))
      current.last = point
      animate()
      return
    }
    if (current.curler) {
      changeCurls(current, current.curler.move(current.look, point, performance.now()))
      current.last = point
      animate()
      return
    }
    if (current.blower) {
      changeAir(current, current.blower.move(current.look, point, performance.now()))
      blowHair(current, current.blower)
      current.last = point
      setAirflow(current.blower.jet())
      animate()
      return
    }
    if (current.comb) {
      combHair(current, current.comb, point)
      return
    }
    if (current.sprayer) {
      changeAir(current, current.sprayer.move(point, performance.now()))
      soakHair(current, current.sprayer)
      current.last = point
      setSpray(current.sprayer.jet())
      animate()
      return
    }
    if (current.sprayTargets) {
      const edits = sprayStroke(current.look, current.sprayTargets, current.last, point, color)
      if (edits.length) {
        dispatch({ type: 'spray', edits, checkpoint: !current.started })
        current.look = applyHairSpray(current.look, edits)
        markEdited(current, edits.map(({ index }) => index))
      }
      current.last = point
      setSpray(sprayJetAt(point, color))
      return
    }
    const hits = current.tool === 'brush' ? motion.current.drag(look, current.last, point) : hitHairStroke(look, current.last, point, motion.current.offsets())
    const fresh = hits.filter((index) => !current.touched.has(index))
    if (fresh.length) {
      if (current.tool === 'soap' && !current.started) releaseBubbles(point)
      if (current.tool === 'brush') {
        dispatch({ type: 'pose', locks: fresh.map((index) => ({ index, flow: look.hair[index].flow })), checkpoint: !current.started })
      } else {
        dispatch({ type: 'style', tool: current.tool, strands: fresh, color, direction: 0, checkpoint: !current.started })
      }
      current.started = true
      fresh.forEach((index) => current.touched.add(index))
      setDragging(true)
      reactToStyling(current.tool)
    }
    if (current.started) animate()
    current.last = point
  }

  function addClip(kind: ClipKind, point: Point) {
    if (full) return
    dispatch({ type: 'clips', clips: [...look.clips, clipAt(look, kind, point)] })
    reactToStyling()
  }

  // Puts the clip in hand on where the finger tapped. Tapping an eye or the nose pokes it instead, so nothing goes on
  // there.
  function tapToClip(point: Point): boolean {
    if (!clip || !isWearable(look, point, offsets) || isFaceSpot(spotAt(point))) return false
    addClip(clip, point)
    if (feeling.current) feeling.current.busy = true
    return true
  }

  // Picks up the clip under the finger, or gets ready to carry the hat, glasses or headband if the finger slides, or
  // puts a new clip on. Carrying something keeps the friend where they stand.
  function startDecorating(event: PointerEvent<SVGSVGElement>, point: Point) {
    const index = clipUnder(look, point, offsets)
    const slot = index < 0 ? wornUnder(look, point) : null
    if (index < 0 && !slot) {
      tapToClip(point)
      return
    }
    event.stopPropagation()
    const spot = slot ? wornSpot(look, slot) : clipPosition(look, look.clips[index], offsets)
    carried.current = { id: event.pointerId, item: slot ?? index, from: point, shift: { x: spot.x - point.x, y: spot.y - point.y }, moved: false }
    if (!slot && feeling.current) feeling.current.busy = true
    setLifted({ item: slot ?? index, ...spot, away: false })
  }

  function fitsAt(item: number | WearSlot, spot: Point): boolean {
    return typeof item === 'number' ? isWearable(look, spot, offsets) : canWearAt(look, item, spot, offsets)
  }

  function carriedTo(held: Carried, point: Point): Point {
    return {
      x: Math.max(0, Math.min(STAGE.width, point.x + held.shift.x)),
      y: Math.max(0, Math.min(STAGE.height, point.y + held.shift.y)),
    }
  }

  function moveCarried(point: Point, binned: boolean) {
    const held = carried.current
    if (!held) return
    if (!held.moved && Math.hypot(point.x - held.from.x, point.y - held.from.y) > CLIP_SLIDE) {
      held.moved = true
      if (feeling.current) feeling.current.busy = true
    }
    if (!held.moved) return
    const spot = carriedTo(held, point)
    setBinning(binned)
    setLifted({ item: held.item, ...spot, away: binned || !fitsAt(held.item, spot) })
  }

  function flushMoves() {
    const pending = moves.current
    moves.current = []
    for (const { point, binned } of pending) {
      if (carried.current) moveCarried(point, binned)
      else {
        if (gesture.current) stroke(point)
        const tickled = feeling.current?.body.move(point)
        if (tickled && !gesture.current?.touched.size) react(tickled, true)
      }
    }
  }

  // Lets go of whatever is being carried: it goes on where it is dropped, or comes off if dropped in the trash can
  // or away from the capybara. A tap on the hat, glasses or headband that didn't carry it puts a clip there or
  // pokes, as it would anywhere else.
  function dropCarried(point: Point | null, poked: BodySpot | null = null, binned = false) {
    const held = carried.current
    if (!held) return
    carried.current = null
    setLifted(null)
    setBinning(false)
    if (svgRef.current?.hasPointerCapture(held.id)) svgRef.current.releasePointerCapture(held.id)
    if (!point) return
    const item = held.item
    if (!held.moved) {
      if (typeof item !== 'number' && !tapToClip(point) && poked) react(poked, false)
      return
    }
    const spot = carriedTo(held, point)
    const fits = !binned && fitsAt(item, spot)
    if (typeof item === 'number') {
      const others = look.clips.filter((_, index) => index !== item)
      // A moved clip goes on top of the others.
      dispatch({ type: 'clips', clips: fits ? [...others, clipAt(look, look.clips[item].kind, spot)] : others })
    } else {
      dispatch(fits ? { type: 'place', slot: item, ...spot } : { type: 'wear', slot: item, item: 'none' })
    }
    if (clip) onPutDown()
    reactToStyling()
  }

  function start(event: PointerEvent<SVGSVGElement>) {
    if (!rendering || gesture.current || carried.current || feeling.current || !event.isPrimary || event.button !== 0) return
    const point = pointFromEvent(event)
    if (!point) return
    // The picture holds on to every press so it always hears it end, even when the friend is picked up and carried.
    event.currentTarget.setPointerCapture(event.pointerId)
    feeling.current = { id: event.pointerId, body: new BodyTouch(point, event.timeStamp), busy: false }
    if (decorating) {
      startDecorating(event, point)
      return
    }
    if (!stylingHair || !tool) return
    gesture.current = {
      id: event.pointerId,
      tool,
      last: point,
      touched: new Set(),
      started: false,
      look,
      growth: tool === 'grow' ? new HairGrowth(look, point, performance.now()) : null,
      curler: tool === 'curl' ? new HairCurler(look, point, performance.now()) : null,
      blower: tool === 'blower' ? new HairBlower(look, point, performance.now(), matchMedia('(prefers-reduced-motion: reduce)').matches) : null,
      comb: tool === 'comb' ? new HairComb(point) : null,
      sprayer: tool === 'wash' ? new HairSprayer(look, point, performance.now()) : null,
      sprayTargets: tool === 'color' ? sprayTargets(look, motion.current.offsets()) : null,
    }
    stroke(point)
  }

  function ownsPointer(id: number) {
    return gesture.current?.id === id || carried.current?.id === id || feeling.current?.id === id
  }

  function finish() {
    moves.current = []
    const current = gesture.current
    if (!current) return
    const swept = current.blower?.settled() ?? []
    const soaked = current.sprayer?.poses(true) ?? []
    current.growth?.stop()
    current.curler?.stop()
    current.blower?.stop()
    current.sprayer?.stop()
    gesture.current = null
    if (current.comb) motion.current.comb(current.comb.poses())
    if (current.comb || (current.tool === 'brush' && current.started)) {
      // The last brushed or combed position becomes the strand's resting shape, so the hair stays where it was left.
      const locks = motion.current.heldStrands().flatMap((index) => {
        const strand = look.hair[index]
        const shift = motion.current.commit(index)
        return shift ? [{ index, flow: strand.flow, shape: addShape(strand.shape, shift) ?? null }] : []
      })
      if (locks.length) dispatch({ type: 'pose', locks, checkpoint: !current.started })
    }
    // Blown hair stays swept the way the air left it, minus the flapping; soaked hair stays hanging.
    if (swept.length) keepPose(current, swept, 'blow')
    if (soaked.length) keepPose(current, soaked, 'soak')
    motion.current.release()
    publish()
    animate()
    setDragging(false)
    setAirflow(null)
    setSpray(null)
    if (svgRef.current?.hasPointerCapture(current.id)) svgRef.current.releasePointerCapture(current.id)
    if (current.sprayer && current.touched.size) shakeOff()
  }

  const finishRef = useRef(finish)
  useEffect(() => { finishRef.current = finish })
  const dropRef = useRef(dropCarried)
  useEffect(() => { dropRef.current = dropCarried })
  useEffect(() => {
    if (!rendering) {
      moves.current = []
      feeling.current = null
      finishRef.current()
      dropRef.current(null)
    }
  }, [rendering])
  useEffect(() => {
    const release = () => { moves.current = []; feeling.current = null; finishRef.current(); dropRef.current(null) }
    const hidden = () => { if (document.visibilityState === 'hidden') release() }
    window.addEventListener('blur', release)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      window.removeEventListener('blur', release)
      document.removeEventListener('visibilitychange', hidden)
    }
  }, [])

  function styleAll(using: HandTool) {
    finish()
    reset()
    if (using === 'wash') {
      dispatch({ type: 'air', edits: wholeHeadRinse(look), checkpoint: true })
      shakeOff()
      return
    }
    dispatch(wholeHeadStyle(using, color))
    reactToStyling(using)
  }

  function restore(action: Extract<SalonAction, { type: 'undo' | 'reset' }>) {
    finish()
    dropCarried(null)
    reset()
    setBubbles([])
    dispatch(action)
  }

  const panelMode = stylingHair ? `styling${tool ? ` tool-${tool}` : ''}` : decorating ? `decorating${clip ? ' clipping' : ''}` : 'visiting'
  return <section ref={panelRef} data-rendering={rendering} data-fps={fps} data-room={room} className={`studio-panel ${panelMode}`} aria-label={stylingHair ? 'Interactive hair studio' : decorating ? 'Bedroom wardrobe' : 'Household play area'}>
    {(room === 'bathroom' || room === 'bedroom') && <div className="studio-actions">
      <button className="round-button" aria-label="Undo last change" disabled={!canUndo} onClick={() => restore({ type: 'undo' })}><Icon name="undo" /></button>
      <button className="round-button" aria-label={decorating ? 'Reset clothes and accessories' : 'Reset hair, makeup and nails'} onClick={() => restore({ type: 'reset', room })}><Icon name="reset" /></button>
    </div>}
    <RoomView room={room} stageRef={stageRef}>
      {renderResidents((pickedUp, bubbleSide, sleeping) => <Capybara
        look={look}
        graphics={graphics}
        svgRef={svgRef}
        className="studio-capy"
        eating={eating}
        eatBeat={eatBeat}
        holding={holding}
        hugBeat={hugBeat}
        dance={dance}
        carried={pickedUp}
        sleeping={sleeping}
        bubbleSide={bubbleSide}
        data-testid={stylingHair || decorating ? 'styling-canvas' : 'resident-canvas'}
        role="group"
        tabIndex={0}
        aria-label={label}
        mood={rinsing ? 'squint' : shelfFlutter ? 'breeze' : dragging && !decorating && tool && !isReaction(mood) ? TOOL_MOODS[tool] : mood}
        beat={beat}
        hairOffsets={shelfFlutter ?? offsets}
        airflow={airflow ?? undefined}
        spray={spray ?? undefined}
        lifted={lifted ?? undefined}
        onPointerDown={start}
        onPointerMove={(event) => {
          if (!rendering) return
          const carrying = carried.current?.id === event.pointerId
          const styling = gesture.current?.id === event.pointerId
          const touch = feeling.current?.id === event.pointerId ? feeling.current : null
          // A mouse that let go outside the picture is only hovering now.
          if (touch && !styling && event.buttons === 0) feeling.current = null
          if (!carrying && !styling && (!touch || event.buttons === 0)) return
          const samples = event.nativeEvent.getCoalescedEvents?.() ?? []
          const binned = carrying && overTrash(event)
          for (const sample of samples.length ? samples : [event]) {
            const point = pointFromEvent(sample)
            if (!point) continue
            // Keep the traced path, but commit input at the selected rendering rate rather than per hardware event.
            moves.current.push({ point, binned })
          }
          animate()
        }}
        onPointerUp={(event) => {
          if (!ownsPointer(event.pointerId)) return
          flushMoves()
          const point = pointFromEvent(event)
          const poked = letGo(event.pointerId, point, event.timeStamp)
          if (carried.current?.id === event.pointerId) {
            dropCarried(point, poked, overTrash(event))
            return
          }
          const current = gesture.current?.id === event.pointerId ? gesture.current : null
          if (current && point) stroke(point)
          // A tap that didn't touch any hair is a poke.
          const quiet = !current?.touched.size
          if (current) finish()
          if (poked && quiet) react(poked, false)
        }}
        onPointerCancel={(event) => {
          if (!ownsPointer(event.pointerId)) return
          moves.current = []
          letGo(event.pointerId, null, event.timeStamp)
          if (carried.current?.id === event.pointerId) dropCarried(null)
          if (gesture.current?.id === event.pointerId) finish()
        }}
        onLostPointerCapture={(event) => {
          if (!ownsPointer(event.pointerId)) return
          moves.current = []
          letGo(event.pointerId, null, event.timeStamp)
          if (carried.current?.id === event.pointerId) dropCarried(null)
          if (gesture.current?.id === event.pointerId) finish()
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          if (decorating && clip) addClip(clip, nextClipSpot(look))
          else if (stylingHair && tool) styleAll(tool)
          else react('belly', false)
        }}
      />)}
      {bubbles.map(bubble => <SoapBubble key={bubble.id} bubble={bubble} onGone={removeBubble} onPop={() => onStyle('pop')} />)}
    </RoomView>
    {((stylingHair && tool) || decorating) && <div className="studio-tray">
      {stylingHair && tool && <button className="tray-button" onClick={() => styleAll(tool)}><Icon name={tool} size={17} /> Do all the hair</button>}
      {decorating && (lifted
        ? <div ref={trashRef} className={`tray-button trash-can${binning ? ' over' : ''}`} data-testid="trash-can">
          <Icon name="trash" size={17} />{binning ? 'Release to remove' : 'Drop here to remove'}
        </div>
        : <button className="tray-button" disabled={!isDressed(look)} onClick={() => { dispatch({ type: 'undress' }); reactToStyling() }}><Icon name="trash" size={17} /> Take it all off</button>)}
      {stylingHair && tool && <button className="tray-button" aria-label="Put down the tool so friends can move" onClick={onPutDown}><Icon name="close" size={15} /> Put down</button>}
    </div>}
  </section>
}
