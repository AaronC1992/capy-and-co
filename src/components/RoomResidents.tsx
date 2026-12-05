import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent, ReactNode } from 'react'
import { CHARACTERS } from '../game/model'
import type { CharacterId, Look, Looks, Spot } from '../game/model'
import { DEFAULT_POSITIONS, PLUSHIE_LABELS, roomPosition } from '../game/home'
import type { BedSide, HomeState, PlushieId, Snack } from '../game/home'
import type { DanceId } from '../game/dances'
import { Capybara } from './Capybara'
import { TuckedIn } from './BedroomRoom'
import type { BubbleSide } from './Capybara'
import { heldSpot, PlushIcon } from './Plushies'
import { revealInRoom, roomViewOf, trackRoomEdge } from './RoomView'
import { ShelfItem } from './ShelfItems'

// A carried friend leans back from the way they're carried, up to this many degrees, and settles upright once the
// finger rests. Setting them down plays a landing squash this long, in milliseconds.
const MAX_LEAN = 14
const LEAN_PER_SPEED = 10
const LEAN_SETTLE = 120
const LANDING_TIME = 480
// A speech bubble switches sides only once its friend is this far (a share of the window's width) past the middle.
const SIDE_MARGIN = 0.04

// Draws the selected friend's live picture, told whether the friend is being carried and which side of their head
// has room for a speech bubble.
type Picture = (carried: boolean, bubbleSide: BubbleSide, sleeping: boolean) => ReactNode
export type Servings = Partial<Record<CharacterId, { snack: Snack; beat: number }>>
// Who is holding which plush, which friends are in the middle of a hug (by hug number), and who is dancing to which dance.
export type Holdings = Partial<Record<CharacterId, PlushieId>>
export type Hugs = Partial<Record<CharacterId, number>>
export type Dances = Partial<Record<CharacterId, DanceId>>
// A held plush let go of on a friend (to), or anywhere else (null), or taken with the keyboard.
export type LetGoPlush = (plush: PlushieId, from: CharacterId, to: CharacterId | null) => void

interface ResidentProps {
  look: Look
  name: string
  selected: boolean
  // Friends can't be moved while a tool or clip is in hand, so brushing or decorating never drags them away.
  movable: boolean
  position: Spot
  onSelect: (id: CharacterId) => void
  onMove: (id: CharacterId, spot: Spot, surface: BedSide | 'shower' | null) => void
  picture?: Picture
  serving?: Servings[CharacterId]
  pillow?: number
  holding?: PlushieId
  hugBeat?: number
  dance?: DanceId
  chosen: CharacterId | null
  onLetGoPlush?: LetGoPlush
}

function RoomResident({ look, name, selected, movable, position, onSelect, onMove, picture, serving, pillow, holding, hugBeat, dance, chosen, onLetGoPlush }: ResidentProps) {
  const frame = useRef<HTMLDivElement>(null)
  const hold = useRef<{ id: number; start: Spot; grab: Spot; client: Spot; moved: boolean; fromBed: boolean; last: { x: number; time: number } } | null>(null)
  const suppressClick = useRef(false)
  const [preview, setPreview] = useState<Spot | null>(null)
  const [lean, setLean] = useState(0)
  const [landing, setLanding] = useState(false)
  const [side, setSide] = useState<BubbleSide | null>(null)
  const settling = useRef<ReturnType<typeof setTimeout> | null>(null)
  const landed = useRef<ReturnType<typeof setTimeout> | null>(null)
  const edgeScroll = useRef<(() => void) | null>(null)
  // Set when the keyboard moves this friend, so the room follows them even if they aren't the one selected.
  const follow = useRef(false)
  useEffect(() => () => {
    if (settling.current) clearTimeout(settling.current)
    if (landed.current) clearTimeout(landed.current)
    edgeScroll.current?.()
  }, [])
  const { x, y } = preview ?? position
  const carried = preview !== null
  const tucked = !carried && pillow !== undefined
  // A bubble on the side of the head nearer the window's edge would be cut off, so it goes on the side facing the
  // middle of what's on screen. Before the friend has been measured, guess from where they stand in the room.
  const bubbleSide: BubbleSide = side ?? (x > 0.5 ? 'left' : 'right')

  const measureSide = useCallback(() => {
    const view = roomViewOf(frame.current)
    if (!view || !frame.current) return
    const box = frame.current.getBoundingClientRect(), edge = view.getBoundingClientRect()
    if (!edge.width) return
    const offset = (box.left + box.right - edge.left - edge.right) / 2 / edge.width
    if (Math.abs(offset) > SIDE_MARGIN) setSide(offset > 0 ? 'left' : 'right')
    else setSide(current => current ?? (offset > 0 ? 'left' : 'right'))
  }, [])
  useLayoutEffect(measureSide, [x, y, measureSide])
  useEffect(() => {
    const view = roomViewOf(frame.current)
    if (!view) return
    view.addEventListener('scroll', measureSide, { passive: true })
    addEventListener('resize', measureSide)
    return () => {
      view.removeEventListener('scroll', measureSide)
      removeEventListener('resize', measureSide)
    }
  }, [measureSide])

  // Keep the selected friend (or one moved with the keyboard) in view when they're chosen or moved.
  useEffect(() => {
    if (hold.current || !(selected || follow.current)) return
    follow.current = false
    if (roomViewOf(frame.current)?.querySelector('.bath-supplies [data-held="true"]')) return
    revealInRoom(frame.current)
  }, [selected, x, y, tucked])

  // Where the carried friend lands if let go with the finger at `client`.
  function destination(client: Spot, grab: Spot) {
    const box = frame.current!.getBoundingClientRect(), area = frame.current!.parentElement!.getBoundingClientRect()
    return roomPosition(client.x - grab.x - area.left, client.y - grab.y - area.top, area, box)
  }

  // The pillow portrait is smaller than the standing picture. Once the standing frame is laid out,
  // put its face in the player's hand instead of reusing a grab offset measured on the bed.
  useLayoutEffect(() => {
    const drag = hold.current
    if (!carried || !drag?.fromBed || !frame.current) return
    const box = frame.current.getBoundingClientRect()
    drag.fromBed = false
    drag.grab = { x: box.width / 2, y: box.height * .45 }
    setPreview(destination(drag.client, drag.grab))
  }, [carried])

  function place(spot: Spot, point: Spot, previousFeet?: Spot) {
    const element = frame.current!
    const view = roomViewOf(element), bed = view?.querySelector('[data-nap-surface]')?.getBoundingClientRect()
    const inside = (box: DOMRect, at = point) => at.x >= box.left && at.x <= box.right && at.y >= box.top && at.y <= box.bottom
    const stall = view?.querySelector('[data-shower-stall]')?.getBoundingClientRect()
    if (view && stall && inside(view.getBoundingClientRect()) && inside(stall) && !(previousFeet && inside(stall, previousFeet))) {
      const head = view.querySelector('[data-shower-head]')!.getBoundingClientRect()
      const box = element.getBoundingClientRect(), area = element.parentElement!.getBoundingClientRect()
      const tag = element.querySelector<HTMLElement>('.resident-tag')!
      // Land on the pan under the nozzle. Small lateral offsets let two friends share the stream.
      const center = head.left + head.width / 2
      const x = Math.max(center - head.width, Math.min(center + head.width, point.x))
      onMove(look.character, roomPosition(x - box.width / 2 - area.left,
        stall.bottom - 2 - box.height + tag.offsetHeight - area.top, area, box), 'shower')
      return
    }
    if (bed && inside(bed) && view && inside(view.getBoundingClientRect())) {
      // Remember a standing place at the foot of the bed for a keyboard wake-up.
      const box = element.getBoundingClientRect(), area = element.parentElement!.getBoundingClientRect()
      onMove(look.character, roomPosition(point.x - box.width / 2 - area.left,
        bed.bottom + bed.height * .6 - box.height - area.top, area, box), point.x < bed.left + bed.width / 2 ? 'left' : 'right')
    } else onMove(look.character, spot, null)
  }

  function stopEdgeScroll() {
    edgeScroll.current?.()
    edgeScroll.current = null
  }

  // While a friend is carried, holding them near the side of the window they're being carried toward slides the room
  // along, so they can be taken anywhere in it. The friend stays under the finger as the room moves.
  function startEdgeScroll() {
    if (edgeScroll.current !== null) return
    const view = roomViewOf(frame.current)
    if (view) edgeScroll.current = trackRoomEdge(view, () => hold.current, () => {
      const drag = hold.current
      if (drag) setPreview(destination(drag.client, drag.grab))
    })
  }

  function cancel() {
    const moved = Boolean(hold.current?.moved)
    suppressClick.current = moved
    hold.current = null
    stopEdgeScroll()
    setPreview(null)
    setLean(0)
    if (settling.current) clearTimeout(settling.current)
    if (!moved) return
    // Back on the floor, wherever the friend was let go (or where they started, if the drag was interrupted).
    if (landed.current) clearTimeout(landed.current)
    setLanding(true)
    landed.current = setTimeout(() => setLanding(false), LANDING_TIME)
  }

  // Only the friend themself picks them up; the name tag just chooses them. The artwork reacts to presses only where
  // the friend is drawn, so the empty corners of the picture never grab anyone.
  function start(event: PointerEvent<HTMLDivElement>) {
    if (!movable || !event.isPrimary || event.button !== 0 || hold.current || !(event.target instanceof Element)) return
    if (event.target.closest('.resident-tag')) return
    const box = event.currentTarget.getBoundingClientRect()
    hold.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, grab: { x: event.clientX - box.left, y: event.clientY - box.top }, client: { x: event.clientX, y: event.clientY }, moved: false, fromBed: tucked, last: { x: event.clientX, time: event.timeStamp } }
    suppressClick.current = false
    // Hold on to the press so the drag keeps hearing it past the friend's outline. The live canvas usually captures
    // its own presses first; otherwise the friend's button (keeping a tap a click) or the frame does.
    let holder: Element | null = event.target
    while (holder && holder !== event.currentTarget && !holder.hasPointerCapture(event.pointerId)) holder = holder.parentElement
    if (holder === event.currentTarget) (event.target.closest('button') ?? event.currentTarget).setPointerCapture(event.pointerId)
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const drag = hold.current
    if (!drag || drag.id !== event.pointerId) return
    if (!drag.moved) {
      if (Math.hypot(event.clientX - drag.start.x, event.clientY - drag.start.y) < 8) return
      drag.moved = true
      event.currentTarget.setPointerCapture(event.pointerId)
      // Picked up again before the last landing finished: lift off straight away.
      if (landed.current) clearTimeout(landed.current)
      setLanding(false)
      startEdgeScroll()
    }
    event.stopPropagation()
    drag.client = { x: event.clientX, y: event.clientY }
    // Swing back from the direction of travel, smoothed so a jittery finger doesn't shake the friend.
    const elapsed = event.timeStamp - drag.last.time
    if (elapsed > 0) {
      const target = Math.max(-MAX_LEAN, Math.min(MAX_LEAN, (event.clientX - drag.last.x) / elapsed * LEAN_PER_SPEED))
      setLean(current => current * 0.6 + target * 0.4)
    }
    drag.last = { x: event.clientX, time: event.timeStamp }
    if (settling.current) clearTimeout(settling.current)
    settling.current = setTimeout(() => setLean(0), LEAN_SETTLE)
    setPreview(drag.fromBed ? position : destination(drag.client, drag.grab))
  }

  function finish(event: PointerEvent<HTMLDivElement>) {
    const drag = hold.current
    if (!drag || drag.id !== event.pointerId) return
    if (drag.moved) {
      event.stopPropagation()
      const point = { x: event.clientX, y: event.clientY }
      place(destination(point, drag.grab), point)
    }
    cancel()
  }

  // Being carried lifts the friend inside the frame. The frame itself stays put on the floor with their shadow, ring and
  // name tag, so the drag keeps measuring the same box.
  const art = picture ? picture(carried, bubbleSide, tucked) : <Capybara look={look} graphics="low" carried={carried} sleeping={tucked}
    bubbleSide={bubbleSide} eating={serving?.snack} eatBeat={serving?.beat} holding={holding} hugBeat={hugBeat} dance={dance} aria-hidden="true" />
  const body = <>
    <span className="resident-shadow" />
    <span className="resident-lift"><span className="resident-swing" style={{ '--lean': `${lean.toFixed(1)}deg` } as CSSProperties}>
      {tucked ? <TuckedIn pillow={pillow}>{art}</TuckedIn> : art}
    </span></span>
    {landing && !tucked && <span className="resident-dust" />}
  </>

  // The frame is only as big as the friend's body and name tag; the picture's empty margins hang outside it, so a
  // friend can reach every edge of the room without leaving it. Split the space around the frame without
  // transforming it: all name tags can layer above all artwork.
  return <div className="resident-slot" data-tucked={tucked} style={{ gridTemplate: `${y}fr auto ${1 - y}fr / ${x}fr auto ${1 - x}fr` }}>
    <div ref={frame} data-resident={look.character} data-selected={selected} data-movable={movable} data-moving={carried} data-landing={landing && !tucked} className="room-resident"
      style={tucked ? { left: `${pillow / 1520 * 100}%` } : undefined}
      onPointerDown={start} onPointerMoveCapture={move} onPointerUpCapture={finish}
      onPointerCancel={event => { if (hold.current?.id === event.pointerId) cancel() }}
      onLostPointerCapture={event => {
        // Moving capture from the artwork to this frame ends a poke, not the resident drag.
        if (hold.current?.id === event.pointerId && !event.currentTarget.hasPointerCapture(event.pointerId)) cancel()
      }}
      onClickCapture={event => { if (suppressClick.current && event.detail) event.stopPropagation() }}>
      {picture ? <div className="resident-art">{body}</div>
        : <button className="resident-art" aria-label={`Choose ${name} in the room`} onClick={() => onSelect(look.character)}>{body}</button>}
      {/* The held plush's handle sits beside the artwork, not in it, so it can be its own button. */}
      {holding && <div className="held-plush-layer" onPointerDown={event => event.stopPropagation()}>
        <ShelfItem id={`held-${holding}`} label={`${PLUSHIE_LABELS[holding]}, held by ${name}`} base={[0, 0]} active={chosen}
          className={`held-plush-grab held-plush-${holding}`} motion={tucked ? { left: '76%', top: '88%' } : { left: `${heldSpot(holding).x / 500 * 100}%`, top: `${heldSpot(holding).y / 520 * 100}%` }}
          onUse={recipient => onLetGoPlush?.(holding, look.character, recipient === look.character ? null : recipient)}
          onLetGo={recipient => { if (recipient !== look.character) onLetGoPlush?.(holding, look.character, recipient) }}><PlushIcon plush={holding} /></ShelfItem>
      </div>}
      <button className="resident-tag" aria-description={movable ? tucked ? 'Sleeping. Drag out of bed or press an arrow key to get up.' : 'Tap to choose. Use the arrow keys to move.' : 'Tap to choose. Put down the tool or clip to move.'}
        onClick={() => onSelect(look.character)}
        onKeyDown={event => {
          const offsets: Record<string, Spot> = { ArrowLeft: { x: -16, y: 0 }, ArrowRight: { x: 16, y: 0 }, ArrowUp: { x: 0, y: -16 }, ArrowDown: { x: 0, y: 16 } }
          const offset = offsets[event.key]
          if (!offset || !movable || !frame.current) return
          event.preventDefault()
          follow.current = true
          if (tucked) {
            if (!event.repeat) onMove(look.character, position, null)
            return
          }
          const area = frame.current.parentElement!.getBoundingClientRect(), box = frame.current.getBoundingClientRect()
          const next = roomPosition(box.left - area.left + offset.x, box.top - area.top + offset.y, area, box)
          place(next, { x: area.left + next.x * (area.width - box.width) + box.width / 2,
            y: area.top + next.y * (area.height - box.height) + box.height - event.currentTarget.offsetHeight },
          { x: box.left + box.width / 2, y: box.bottom - event.currentTarget.offsetHeight })
        }}>{name}</button>
    </div>
  </div>
}

export function RoomResidents({ active, residents, looks, positions, movable, onSelect, onMove, picture, servings, sleepers = [], holdings, hugs, dances, onLetGoPlush }: {
  active: CharacterId | null
  residents: CharacterId[]
  looks: Looks
  positions: HomeState['positions']
  movable: boolean
  onSelect: ResidentProps['onSelect']
  onMove: ResidentProps['onMove']
  // The live studio canvas, drawn for the selected friend in place of their plain picture.
  picture?: Picture
  servings?: Servings
  sleepers?: HomeState['sleepers']
  holdings?: Holdings
  hugs?: Hugs
  dances?: Dances
  onLetGoPlush?: LetGoPlush
}) {
  const pillows = [620, 796, 708]
  return <div className="room-residents">{CHARACTERS.filter(friend => residents.includes(friend.id)).map(friend =>
    <RoomResident key={friend.id} name={friend.name} selected={friend.id === active} movable={movable}
      position={positions?.[friend.id] ?? DEFAULT_POSITIONS[friend.id]} look={looks[friend.id]} onSelect={onSelect} onMove={onMove}
      picture={friend.id === active ? picture : undefined} serving={servings?.[friend.id]} pillow={pillows[sleepers.indexOf(friend.id)]}
      holding={holdings?.[friend.id]} hugBeat={hugs?.[friend.id]} dance={dances?.[friend.id]} chosen={active} onLetGoPlush={onLetGoPlush} />)}</div>
}
