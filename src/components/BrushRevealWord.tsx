import { useEffect, useRef } from 'react'
import type { PointerEvent } from 'react'

type Point = { x: number; y: number }

function distanceToStroke(point: Point, start: Point, end: Point) {
  const dx = end.x - start.x
  const dy = end.y - start.y
  const lengthSquared = dx * dx + dy * dy
  const projection = lengthSquared === 0
    ? 0
    : Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared))

  return Math.hypot(point.x - start.x - dx * projection, point.y - start.y - dy * projection)
}

export function BrushRevealWord({ word, offset }: { word: string; offset: number }) {
  const lastPoint = useRef<Point | null>(null)
  const resetTimers = useRef(new Map<HTMLSpanElement, number>())

  useEffect(() => {
    const timers = resetTimers.current
    return () => {
      for (const timer of timers.values()) window.clearTimeout(timer)
      timers.clear()
    }
  }, [])

  const paint = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const wordElement = event.currentTarget
    const point = { x: event.clientX, y: event.clientY }
    const start = lastPoint.current ?? point
    const radius = Number.parseFloat(getComputedStyle(wordElement).fontSize) * 1.5
    lastPoint.current = point

    const glyphs = [...wordElement.querySelectorAll<HTMLSpanElement>('.hero-title-letter')].map((letter) => {
      const rect = letter.getBoundingClientRect()
      const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      return { letter, proximity: Math.max(0, 1 - distanceToStroke(center, start, point) / radius) }
    })

    for (const { letter, proximity } of glyphs) {
      if (proximity <= 0) continue

      const strength = proximity * proximity * (3 - 2 * proximity)
      const previous = Number.parseFloat(letter.style.getPropertyValue('--brush-strength')) || 0
      letter.style.setProperty('--brush-strength', `${Math.max(previous, strength * 100)}%`)

      window.clearTimeout(resetTimers.current.get(letter))
      resetTimers.current.set(letter, window.setTimeout(() => {
        letter.style.removeProperty('--brush-strength')
        resetTimers.current.delete(letter)
      }, 2500))
    }
  }

  return (
    <span
      className="hero-title-word hero-title-brush"
      aria-hidden="true"
      onPointerEnter={paint}
      onPointerMove={paint}
      onPointerLeave={() => { lastPoint.current = null }}
      onPointerCancel={() => { lastPoint.current = null }}
    >
      {Array.from(word, (character, index) => (
        <span
          className="hero-title-letter"
          key={index}
          style={{ animationDelay: `${160 + (offset + index) * 15}ms` }}
        >
          {character}
        </span>
      ))}
    </span>
  )
}
