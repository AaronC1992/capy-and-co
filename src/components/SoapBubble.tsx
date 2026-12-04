import { useEffect, useState } from 'react'

export interface FloatingBubble { id: number; x: number; y: number }

export function SoapBubble({ bubble, onGone, onPop }: {
  bubble: FloatingBubble; onGone: (id: number) => void; onPop: () => void
}) {
  const [popped, setPopped] = useState(false)
  const { id, x, y } = bubble
  useEffect(() => {
    const timer = setTimeout(() => onGone(id), popped ? 240 : 8000)
    return () => clearTimeout(timer)
  }, [id, popped, onGone])

  const side = id % 2 ? 1 : -1
  const spread = 38 + (Math.floor(id / 2) % 3) * 17
  return <button type="button" className={`soap-bubble ${side < 0 ? 'drift-left' : ''}`} aria-label="Pop soap bubble" disabled={popped}
    style={{ left: `clamp(28px, calc(${x}% + ${side * spread - 24}px), calc(100% - 76px))`,
      top: `clamp(62px, calc(${y}% - ${54 + (id % 3) * 12}px), calc(100% - 54px))` }}
    onClick={() => { setPopped(true); onPop() }}>
    {popped ? <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" strokeLinecap="round" strokeWidth="3.5">
      <path d="m24 3 1 7m17 4-6 4m-2 23-3-7M6 33l7-3" stroke="#5498aa" />
      <path d="m9 8 6 6m28 15-7-2m-18 17 2-7" stroke="#c57fa1" />
    </svg> : <span aria-hidden="true" />}
  </button>
}
