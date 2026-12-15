import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent, RefObject } from 'react'
import './HeroOverlayPreview.css'

const arrowOffsets: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))

const answer = 'x = 16'
const firstStep = 'Add 4 to both sides to get ¾x = 12.'
const secondStep = 'Multiply both sides by 4/3 to get x = 16.'
const responseLength = answer.length + firstStep.length + secondStep.length
// The equation is already visible in the first frame. Give it a brief reading beat.
const answerStart = 0.65
const charactersPerSecond = 32

function resistPull(distance: number) {
  return (8 * distance) / (24 + Math.abs(distance))
}

export function HeroOverlayPreview({ videoRef, onReplay }: {
  videoRef: RefObject<HTMLVideoElement | null>
  onReplay: () => void
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
  const [edgePull, setEdgePull] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [typedCharacters, setTypedCharacters] = useState(-1)
  const visibleAnswer = answer.slice(0, Math.max(0, typedCharacters))
  const visibleFirstStep = firstStep.slice(0, Math.max(0, typedCharacters - answer.length))
  const visibleSecondStep = secondStep.slice(0, Math.max(0, typedCharacters - answer.length - firstStep.length))

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    const syncResponse = () => {
      window.cancelAnimationFrame(frame)
      const elapsed = video.currentTime - answerStart
      const count = elapsed >= 0
        ? reducedMotion.matches ? responseLength : Math.min(responseLength, Math.floor(elapsed * charactersPerSecond) + 1)
        : video.paused && video.currentTime === 0 ? -1 : 0

      setTypedCharacters(count)
      if (!video.paused && count < responseLength) frame = window.requestAnimationFrame(syncResponse)
    }

    const events = ['playing', 'pause', 'seeking', 'seeked', 'ended']
    events.forEach(event => video.addEventListener(event, syncResponse))
    syncResponse()
    return () => {
      window.cancelAnimationFrame(frame)
      events.forEach(event => video.removeEventListener(event, syncResponse))
    }
  }, [videoRef])

  const moveTo = (left: number, top: number, resistAtEdge = false) => {
    const stage = stageRef.current?.getBoundingClientRect()
    const preview = previewRef.current?.getBoundingClientRect()
    if (!stage || !preview) return

    const travelX = stage.width - preview.width
    const travelY = stage.height - preview.height
    const offsetX = left - stage.left
    const offsetY = top - stage.top
    const x = travelX > 0 ? clamp(offsetX / travelX) : 1
    const y = travelY > 0 ? clamp(offsetY / travelY) : 0

    setPosition(previous => ({
      x: travelX > 0 ? x : previous?.x ?? 1,
      y: travelY > 0 ? y : previous?.y ?? 0,
    }))
    if (resistAtEdge) {
      setEdgePull({
        x: travelX > 0 ? resistPull(offsetX - x * travelX) : 0,
        y: travelY > 0 ? resistPull(offsetY - y * travelY) : 0,
      })
    }
  }

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    const preview = previewRef.current?.getBoundingClientRect()
    if (!preview || event.button !== 0 || drag.current) return

    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = {
      pointerId: event.pointerId,
      offsetX: event.clientX - preview.left,
      offsetY: event.clientY - preview.top,
    }
    setDragging(true)
  }

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const activeDrag = drag.current
    if (activeDrag?.pointerId !== event.pointerId) return
    moveTo(event.clientX - activeDrag.offsetX, event.clientY - activeDrag.offsetY, true)
  }

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (drag.current?.pointerId !== event.pointerId) return
    drag.current = null
    setEdgePull({ x: 0, y: 0 })
    setDragging(false)
  }

  const moveWithKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const offset = arrowOffsets[event.key]
    const preview = previewRef.current?.getBoundingClientRect()
    if (!offset || !preview || drag.current) return

    event.preventDefault()
    moveTo(preview.left + offset[0] * 16, preview.top + offset[1] * 16)
  }

  return (
    <div className="hero-overlay-preview-stage" ref={stageRef}>
      <div
        className="hero-overlay-preview"
        ref={previewRef}
        role="group"
        aria-label="HeySolvely chat overlay preview"
        data-dragging={dragging}
        style={position ? {
          left: `${position.x * 100}%`,
          top: `${position.y * 100}%`,
          translate: `${position.x * -100}% ${position.y * -100}%`,
          transform: `translate(${edgePull.x}px, ${edgePull.y}px)`,
        } : undefined}
      >
        <div
          className="hero-overlay-preview-header"
          role="group"
          aria-label="Move overlay preview with the arrow keys"
          tabIndex={0}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onKeyDown={moveWithKey}
        >
          <svg className="hero-overlay-preview-settings" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="m17.447,8.605l-.673-.336c-.167-.653-.425-1.268-.761-1.834l.238-.715c.12-.359.026-.756-.242-1.023l-.707-.707c-.268-.269-.665-.363-1.023-.242l-.715.238c-.565-.336-1.181-.594-1.834-.761l-.336-.673c-.169-.339-.516-.553-.895-.553h-1c-.379,0-.725.214-.895.553l-.336.673c-.653.167-1.268.425-1.834.761l-.715-.238c-.359-.121-.755-.026-1.023.242l-.707.707c-.268.268-.361.664-.242,1.023l.238.715c-.336.565-.594,1.181-.761,1.834l-.673.336c-.339.169-.553.516-.553.895v1c0,.379.214.725.553.895l.673.336c.167.653.425,1.268.761,1.834l-.238.715c-.12.359-.026.756.242,1.023l.707.707c.19.191.446.293.707.293.106,0,.212-.017.316-.051l.715-.238c.565.336,1.181.594,1.834.761l.336.673c.169.339.516.553.895.553h1c.379,0,.725-.214.895-.553l.336-.673c.653-.167,1.268-.425,1.834-.761l.715.238c.104.035.21.051.316.051.261,0,.517-.103.707-.293l.707-.707c.268-.268.361-.664.242-1.023l-.238-.715c.336-.565.594-1.181.761-1.834l.673-.336c.339-.169.553-.516.553-.895v-1c0-.379-.214-.725-.553-.895Zm-7.447,6.395c-2.761,0-5-2.239-5-5s2.239-5,5-5,5,2.239,5,5-2.239,5-5,5Z" />
          </svg>
          <div className="hero-overlay-preview-tabs">
            <span className="hero-overlay-preview-active-tab">Chat</span>
            <span>Transcript</span>
          </div>
          <div className="hero-overlay-preview-window-controls">
            <svg viewBox="0 0 18 18" aria-hidden="true">
              <path d="M3.25 9H14.75" />
            </svg>
            <svg viewBox="0 0 18 18" aria-hidden="true">
              <path d="M14 4L4 14M4 4L14 14" />
            </svg>
          </div>
        </div>

        <div className="hero-overlay-preview-chat" id="homework-demo-chat" role="log" aria-label="Sample tutoring conversation" aria-busy={typedCharacters >= 0 && typedCharacters < responseLength}>
          {typedCharacters < 0 ? (
            <p className="hero-overlay-preview-helper">Try the demo to see Solvely work through the sample problem.</p>
          ) : (
            <>
              <p className="hero-overlay-preview-prompt">Can you solve this and show me the steps?</p>
              {typedCharacters === 0 ? (
                <p className="hero-overlay-preview-helper">Reading the sample question…</p>
              ) : (
                <div className="hero-overlay-preview-response">
                  <p className="hero-overlay-preview-answer-label">Answer</p>
                  <p className="hero-overlay-preview-answer">{visibleAnswer}</p>
                  {visibleFirstStep && (
                    <ol className="hero-overlay-preview-steps" aria-label="Solution steps">
                      <li>{visibleFirstStep}</li>
                      {visibleSecondStep && <li>{visibleSecondStep}</li>}
                    </ol>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className="hero-overlay-preview-footer">
          <div className="hero-overlay-preview-input">
            <div className="hero-overlay-preview-placeholder" aria-hidden="true">
              <span>Ask anything ·</span>
              <span className="hero-overlay-preview-key">Ctrl</span>
              <span className="hero-overlay-preview-key">
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H3m5-5-5 5 5 5" /></svg>
              </span>
              <span>Assist</span>
            </div>
            <span className="hero-overlay-preview-dots" aria-hidden="true">
              <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                <circle cx="4.5" cy="9" r="1.125" />
                <circle cx="9" cy="9" r="1.125" />
                <circle cx="13.5" cy="9" r="1.125" />
              </svg>
            </span>
            <button
              type="button"
              className="hero-overlay-preview-send"
              aria-label="Replay demo video"
              aria-controls="homework-demo-video homework-demo-chat"
              onClick={onReplay}
            >
              <svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
                <path transform="translate(3 3)" d="m11.544.458c-.413-.414-1.016-.562-1.573-.381L1.078,2.935C.486,3.125.077,3.627.01,4.244c-.068.618.224,1.197.761,1.511l2.784,1.63,2.74-2.74c.293-.293.768-.293,1.061,0,.293.293.293.768,0,1.061l-2.736,2.736,1.626,2.789c.283.486.784.771,1.334.771.058,0,.116-.003.175-.01.618-.067,1.12-.476,1.311-1.068l2.858-8.894c.179-.557.033-1.159-.38-1.572Z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
