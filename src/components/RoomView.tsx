import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent, ReactNode, Ref } from 'react'
import type { RoomId } from '../game/home'
import type { Spot } from '../game/model'
import { SalonRoom } from './SalonRoom'

// A mouse has to slide this far on the room before it pans, so a click stays a click.
const PAN_SLOP = 6
// A room let go mid-swipe keeps gliding, losing this much of its speed every 16 ms, until it is slower than
// GLIDE_STOP pixels per millisecond. It never glides faster than GLIDE_MAX.
const GLIDE_FRICTION = 0.94
const GLIDE_STOP = 0.02
const GLIDE_MAX = 4

function reducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
}

// The window onto the room an element is in.
export function roomViewOf(element: Element | null): HTMLElement | null {
  return element?.closest<HTMLElement>('.room-view') ?? null
}

// Keep scrolling even when a carried friend or item is held still at the edge.
export function trackRoomEdge(view: HTMLElement, pointer: () => { start: Spot; client: Spot } | null, onScroll?: () => void) {
  let frame: number, then = performance.now(), place: number | null = null
  const step = (now: number) => {
    const drag = pointer()
    if (!drag) return
    const elapsed = Math.min(now - then, 64)
    then = now
    const edge = view.getBoundingClientRect(), zone = Math.min(56, edge.width / 6), x = drag.client.x
    const depth = x < edge.left + zone && x < drag.start.x ? (x - edge.left - zone) / zone
      : x > edge.right - zone && x > drag.start.x ? (x - edge.right + zone) / zone : 0
    if (depth) {
      const before = view.scrollLeft
      // Accumulate fractions so rounding scrollLeft doesn't stall a slow scroll.
      place = Math.max(0, Math.min(view.scrollWidth - view.clientWidth, (place ?? before) + Math.max(-1, Math.min(1, depth)) * .9 * elapsed))
      view.scrollLeft = place
      if (view.scrollLeft !== before) onScroll?.()
    } else place = null
    frame = requestAnimationFrame(step)
  }
  frame = requestAnimationFrame(step)
  return () => cancelAnimationFrame(frame)
}

// Pans the room just enough to show all of the element (or centers it, if it is too wide to fit).
export function revealInRoom(element: Element | null) {
  const view = roomViewOf(element)
  if (!element || !view) return
  const box = element.getBoundingClientRect(), frame = view.getBoundingClientRect()
  const margin = Math.min(24, frame.width / 10)
  const shift = box.width > frame.width - margin * 2 ? (box.left + box.right - frame.left - frame.right) / 2
    : box.left < frame.left + margin ? box.left - frame.left - margin
      : box.right > frame.right - margin ? box.right - frame.right + margin : 0
  if (Math.abs(shift) >= 1) view.scrollBy({ left: shift, behavior: reducedMotion() ? 'auto' : 'smooth' })
}

interface Pan { id: number; from: number; scroll: number; moved: boolean; speed: number; last: { x: number; time: number } }

// When the panorama is wider than its window, a finger swipes it natively; a mouse or pen drags the walls or
// floor here. Only the room picture pans it, so pressing a friend, a name tag or a soap bubble never does.
export function RoomView({ room, stageRef, children }: { room: RoomId; stageRef?: Ref<HTMLDivElement>; children?: ReactNode }) {
  const view = useRef<HTMLDivElement>(null)
  const pan = useRef<Pan | null>(null)
  const suppressDoorClick = useRef(false)
  const glide = useRef<number | null>(null)
  // How far across the room the window is, so a resized window keeps showing the same part of it.
  const across = useRef(0.5)
  const [panning, setPanning] = useState(false)

  function halt() {
    if (glide.current !== null) cancelAnimationFrame(glide.current)
    glide.current = null
  }

  // Open on the selected friend, or the middle of the room.
  useLayoutEffect(() => {
    const scroller = view.current
    if (!scroller) return
    const chosen = scroller.querySelector('.room-resident[data-selected="true"]')?.getBoundingClientRect()
    const frame = scroller.getBoundingClientRect()
    if (chosen) scroller.scrollLeft += (chosen.left + chosen.right - frame.left - frame.right) / 2
    else scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2
  }, [])

  useEffect(() => {
    const scroller = view.current
    if (!scroller) return
    const range = () => scroller.scrollWidth - scroller.clientWidth
    const remember = () => { if (range() > 0) across.current = scroller.scrollLeft / range() }
    remember()
    scroller.addEventListener('scroll', remember, { passive: true })
    scroller.addEventListener('wheel', halt, { passive: true })
    const resized = typeof ResizeObserver === 'function' ? new ResizeObserver(() => { scroller.scrollLeft = across.current * range() }) : null
    resized?.observe(scroller)
    return () => {
      scroller.removeEventListener('scroll', remember)
      scroller.removeEventListener('wheel', halt)
      resized?.disconnect()
      halt()
    }
  }, [])

  function coast(scroller: HTMLElement, speed: number) {
    let place = scroller.scrollLeft, then = performance.now()
    const step = (now: number) => {
      const elapsed = Math.min(now - then, 64), end = scroller.scrollWidth - scroller.clientWidth
      then = now
      place = Math.max(0, Math.min(end, place - speed * elapsed))
      scroller.scrollLeft = place
      speed *= GLIDE_FRICTION ** (elapsed / 16)
      glide.current = Math.abs(speed) > GLIDE_STOP && place > 0 && place < end ? requestAnimationFrame(step) : null
    }
    glide.current = requestAnimationFrame(step)
  }

  function start(event: PointerEvent<HTMLDivElement>) {
    halt()
    suppressDoorClick.current = false
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0 || pan.current) return
    if (!(event.target instanceof Element)) return
    const door = event.target.closest('.wardrobe-door')
    if (!door && !event.target.closest('.salon-room')) return
    pan.current = { id: event.pointerId, from: event.clientX, scroll: event.currentTarget.scrollLeft, moved: false, speed: 0, last: { x: event.clientX, time: event.timeStamp } }
    const holder = door ?? event.currentTarget
    holder.setPointerCapture(event.pointerId)
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const current = pan.current
    if (!current || current.id !== event.pointerId) return
    const travel = event.clientX - current.from
    if (!current.moved) {
      if (Math.abs(travel) < PAN_SLOP) return
      current.moved = true
      setPanning(true)
    }
    const elapsed = event.timeStamp - current.last.time
    if (elapsed > 0) current.speed = current.speed * 0.2 + (event.clientX - current.last.x) / elapsed * 0.8
    current.last = { x: event.clientX, time: event.timeStamp }
    event.currentTarget.scrollLeft = current.scroll - travel
  }

  function end(event: PointerEvent<HTMLDivElement>, thrown: boolean) {
    const current = pan.current
    if (!current || current.id !== event.pointerId) return
    pan.current = null
    suppressDoorClick.current = current.moved
    setPanning(false)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    // A swipe that had stopped before letting go doesn't glide.
    if (thrown && current.moved && event.timeStamp - current.last.time < 80 && !reducedMotion()) {
      coast(event.currentTarget, Math.max(-GLIDE_MAX, Math.min(GLIDE_MAX, current.speed)))
    }
  }

  return <div ref={view} className="room-view" data-panning={panning} tabIndex={0} role="group"
    aria-label="Room. Drag the floor or walls, or use the left and right arrow keys, to look around."
    onPointerDown={start} onPointerMove={drag} onPointerUp={event => end(event, true)}
    onPointerCancel={event => end(event, false)} onLostPointerCapture={event => end(event, false)}
    onClickCapture={event => {
      if (suppressDoorClick.current && event.detail && event.target instanceof Element && event.target.closest('.wardrobe-door')) event.stopPropagation()
    }}>
    <div ref={stageRef} className="room-stage">
      <SalonRoom room={room} />
      {children}
    </div>
  </div>
}
