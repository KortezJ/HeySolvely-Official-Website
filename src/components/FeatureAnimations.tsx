import { useEffect, useState } from 'react'
import './FeatureAnimations.css'
import './HeroOverlayPreview.css'
import { SettingsIcon, MinusIcon, XIcon, PauseIcon, StopIcon, CopyIcon, ArrowLeftIcon, DotsIcon, SendIcon } from './OverlayVisualIcons'

function OverlayHeader({ active }: { active: 'Chat' | 'Transcript' }) {
  return <div className={`feature-overlay-header${active === 'Transcript' ? ' is-transcript' : ''}`}>
    <span className="feature-overlay-gear"><SettingsIcon size={18} /></span>
    <div className="feature-overlay-tabs"><span className={active === 'Chat' ? 'active' : ''}>Chat</span><span className={active === 'Transcript' ? 'active' : ''}>Transcript</span></div>
    {active === 'Transcript' && <div className="feature-transcript-controls"><span><PauseIcon size={13} /></span><span><StopIcon size={13} /></span><span className="feature-copy-control"><CopyIcon size={14} /> <span>Copy all</span></span></div>}
    <div className="feature-overlay-actions"><MinusIcon size={16} /><XIcon size={16} /></div>
  </div>
}

export function TranscriptionAnimation() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reducedMotion.matches) return
    const timer = window.setInterval(() => setSeconds(value => value >= 59 ? 0 : value + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const timestamp = `00:${String(seconds).padStart(2, '0')}`
  return <div className="feature-animation transcript-animation" aria-hidden="true">
    <div className="feature-recording-clock"><strong>{timestamp}</strong><span><i className="feature-record-dot" /> Recording</span></div>
    <div className="feature-waveform">{Array.from({ length: 56 }, (_, i) => <i key={i} style={{ animationDelay: `${i * -0.075}s` }} />)}</div>
    <div className="hero-overlay-preview feature-card-overlay transcript-overlay"><OverlayHeader active="Transcript" /><div className="hero-overlay-preview-chat feature-overlay-content"><div className="feature-transcript-bubble"><span className="feature-transcript-reveal">Today we’ll look at how cells turn energy into a form they can use.</span><span className="feature-caret" /></div><div className="feature-transcript-meta"><span className="feature-record-dot" /> Listening</div></div></div>
  </div>
}

export function ScreenHelpAnimation() {
  return <div className="feature-animation screen-animation" aria-hidden="true">
    <div className="feature-worksheet"><div className="feature-worksheet-top"><span>● ● ●</span><span>Practice worksheet</span><span>•••</span></div><div className="feature-worksheet-body"><span>CALCULUS · PRACTICE</span><div className="feature-sheet-divider"/><small>QUESTION 04</small><p>Differentiate the following function.</p><strong>f(x) = x² + 3x</strong><div className="feature-workspace-label">YOUR WORK</div><div className="feature-worksheet-lines"><i /><i /><i /></div></div></div>
    <div className="hero-overlay-preview feature-card-overlay answer-overlay"><OverlayHeader active="Chat" /><div className="hero-overlay-preview-chat feature-overlay-content"><div className="hero-overlay-preview-prompt">How do I solve this?</div><div className="hero-overlay-preview-response feature-response"><span className="hero-overlay-preview-answer-label">Answer</span><b>f′(x) = 2x + 3</b><ol className="hero-overlay-preview-steps"><li>The derivative of x² is 2x.</li><li>The derivative of 3x is 3.</li></ol></div></div><div className="hero-overlay-preview-footer"><div className="hero-overlay-preview-input"><div className="hero-overlay-preview-placeholder">Ask anything · <span className="hero-overlay-preview-key">Ctrl</span> <span className="hero-overlay-preview-key"><ArrowLeftIcon size={10} /></span> Assist</div><span className="hero-overlay-preview-dots"><DotsIcon size={16} /></span><span className="hero-overlay-preview-send"><SendIcon size={16} /></span></div></div></div>
  </div>
}
