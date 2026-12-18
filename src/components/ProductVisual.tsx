import './ProductVisual.css'
import { BrandMark } from './BrandMark'

type VisualKind = 'capture' | 'explanation' | 'workspace' | 'transcription' | 'screen' | 'focus'

function VisualIcon({ name }: { name: 'spark' | 'scan' | 'mic' | 'cursor' | 'check' | 'window' }) {
  const paths = {
    spark: <><path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    scan: <><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5" /><path d="M7 12h10" /></>,
    mic: <><rect x="9" y="2" width="6" height="13" rx="3" /><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8" /></>,
    cursor: <path d="m5 3 14 10-7 1.5L9 21 5 3Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    window: <><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M3 9h18" /></>,
  }
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function WindowBar({ label }: { label: string }) {
  return <div className="pv-window-bar"><span className="pv-dots"><i /><i /><i /></span><span>{label}</span></div>
}

function Worksheet() {
  return <div className="pv-worksheet">
    <span className="pv-paper-label">Practice problem</span>
    <strong>3x + 7 = 22</strong>
    <span className="pv-line" /><span className="pv-line pv-line-short" />
  </div>
}

function AnswerPanel() {
  return <div className="pv-answer-panel">
    <div className="pv-answer-title"><VisualIcon name="spark" /> HeySolvely</div>
    <div className="pv-answer-result">x = 5</div>
    <div className="pv-answer-step"><span>1</span> Subtract 7 from both sides</div>
    <div className="pv-answer-step"><span>2</span> Divide both sides by 3</div>
  </div>
}

export function ProductVisual({ kind }: { kind: VisualKind }) {
  return <div className={`product-visual pv-${kind}`} aria-hidden="true">
    {(kind === 'capture' || kind === 'screen') && <div className="pv-window pv-capture-window">
      <WindowBar label="Math practice" />
      <div className="pv-capture-body"><Worksheet /><div className="pv-selection"><VisualIcon name="scan" /> Capture</div></div>
    </div>}
    {kind === 'explanation' && <div className="pv-explanation-wrap"><AnswerPanel /></div>}
    {kind === 'workspace' && <>
      <div className="pv-window pv-workspace-window"><WindowBar label="Study workspace" />
        <div className="pv-workspace-body"><span className="pv-paper-label">Algebra notes</span><strong>Linear equations</strong>
          <span className="pv-line" /><span className="pv-line" /><span className="pv-line pv-line-short" />
          <div className="pv-equation">3x + 7 = 22</div>
        </div>
      </div><AnswerPanel />
    </>}
    {kind === 'transcription' && <div className="pv-window pv-transcript-window">
      <WindowBar label="Lecture notes" />
      <div className="pv-transcript-body"><div className="pv-recording"><VisualIcon name="mic" /><span>Transcribing</span></div>
        <div className="pv-wave">{[12, 22, 15, 35, 26, 44, 18, 30, 42, 20, 34, 15, 25, 12, 19].map((height, i) => <i key={i} style={{ height }} />)}</div>
        <span className="pv-line" /><span className="pv-line pv-line-short" />
      </div>
    </div>}
    {kind === 'focus' && <div className="pv-focus-scene">
      <div className="pv-focus-window"><WindowBar label="Workspace" /><span className="pv-line" /><span className="pv-line pv-line-short" /></div>
      <div className="pv-focus-overlay"><BrandMark /><span>HeySolvely</span></div>
      <div className="pv-focus-cursor"><VisualIcon name="cursor" /></div>
    </div>}
  </div>
}
