import { useRef, useState } from 'react'
import './WebDashboard.css'

const tools = [
  { id: 'humanizer', name: 'Humanizer', icon: 'M4 20l4-1 12-12-3-3L5 16z M14 7l3 3', action: 'Humanize' },
  { id: 'detector', name: 'AI Detector', icon: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12z M14 14l6 6', action: 'Detect AI' },
  { id: 'plagiarism', name: 'Plagiarism Checker', icon: 'M7 3h9l4 4v14H7z M15 3v5h5 M10 12h7 M10 16h5', action: 'Check plagiarism' },
  { id: 'grammar', name: 'Grammar Checker', icon: 'M4 12l5 5L20 6 M4 6h7', action: 'Check grammar' },
  { id: 'image', name: 'AI Image Detector', icon: 'M3 5h18v14H3z M3 16l5-5 4 4 4-5 5 6 M8 8h.01', action: 'Detect image' },
] as const

type ToolId = typeof tools[number]['id']
type Setting = { label: string; options: readonly string[] }

const toolSettings: Record<ToolId, readonly Setting[]> = {
  humanizer: [
    { label: 'Readability', options: ['University', 'High School', 'Professional'] },
    { label: 'Purpose', options: ['General', 'Academic', 'Business', 'Creative'] },
    { label: 'Strength', options: ['Simple', 'Standard', 'Enhanced'] },
  ],
  detector: [{ label: 'Language', options: ['Auto detect', 'English', 'Spanish', 'French'] }],
  plagiarism: [{ label: 'Sources', options: ['All sources', 'Web sources', 'Academic sources'] }],
  grammar: [{ label: 'Writing style', options: ['Standard', 'Formal', 'Academic', 'Casual'] }],
  image: [{ label: 'Scan type', options: ['General', 'Photo', 'Illustration'] }],
}

function ToolIcon({ icon }: { icon: string }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icon}/></svg>
}

export function WebDashboard() {
  const [expanded, setExpanded] = useState(true)
  const [toolsOpen, setToolsOpen] = useState(true)
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [active, setActive] = useState<ToolId>('humanizer')
  const [drafts, setDrafts] = useState<Partial<Record<ToolId, string>>>({})
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [notice, setNotice] = useState('')
  const [imageName, setImageName] = useState('')
  const toolMenu = useRef<HTMLDetailsElement>(null)
  const tool = tools.find(item => item.id === active)!
  const draft = drafts[active] || ''
  const words = draft.trim() ? draft.trim().split(/\s+/).length : 0

  function selectTool(id: ToolId) {
    setActive(id)
    setNotice('')
    if (toolMenu.current) toolMenu.current.open = false
  }

  async function pasteText() {
    try {
      const text = await navigator.clipboard.readText()
      setDrafts(previous => ({ ...previous, [active]: text }))
      setNotice('')
    } catch {
      setNotice('Use your keyboard to paste into the editor.')
    }
  }

  function trySample() {
    setDrafts(previous => ({ ...previous, [active]: 'A clear first draft helps readers follow the main idea. Revising the structure and wording can make the message easier to understand.' }))
    setNotice('')
  }

  return <main className={`web-dashboard${expanded ? ' is-expanded' : ''}`}>
    <aside className="web-dashboard-sidebar" aria-label="Dashboard sidebar">
      <div className="web-dashboard-sidebar-header">
        <div className="web-dashboard-brand"><span className="web-dashboard-mark"><img src="/heysolvely-mark.png" alt="" /></span>{expanded && <span>HeySolvely</span>}</div>
        <button className="web-dashboard-toggle" aria-label={expanded ? 'Collapse sidebar' : 'Expand sidebar'} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/><path d={expanded ? 'm16 9-3 3 3 3' : 'm14 9 3 3-3 3'}/></svg>
        </button>
      </div>
      <nav className="web-dashboard-tools" aria-label="Writing tools">
        {expanded && <button className="web-dashboard-tools-heading" type="button" aria-expanded={toolsOpen} onClick={() => setToolsOpen(!toolsOpen)}>
          <span>Writing tools</span><span aria-hidden="true">{toolsOpen ? '⌄' : '›'}</span>
        </button>}
        {(toolsOpen || !expanded) && <div className="web-dashboard-tool-list">
          {tools.map(item => <button key={item.id} className={`web-dashboard-tool${active === item.id ? ' is-active' : ''}`} type="button" title={item.name} aria-label={item.name} aria-current={active === item.id ? 'page' : undefined} onClick={() => selectTool(item.id)}>
            <ToolIcon icon={item.icon}/>{expanded && <span>{item.name}</span>}
          </button>)}
        </div>}
      </nav>
      <div className="web-dashboard-sidebar-bottom">
        <button className="web-dashboard-upgrade" type="button" onClick={() => setUpgradeOpen(true)} aria-label="Upgrade" title="Upgrade">
          <ToolIcon icon="m3 8 4 4 5-8 5 8 4-4-2 12H5z"/>{expanded && <span>Upgrade</span>}
        </button>
        <div className="web-dashboard-profile"><span role="img" aria-label="Profile placeholder" /></div>
      </div>
    </aside>
    <section className="web-dashboard-canvas" aria-label={tool.name}>
      <div className="wd-workspace-header">
        <details className="wd-tool-picker" ref={toolMenu}>
          <summary><ToolIcon icon={tool.icon}/><span>{tool.name}</span><span aria-hidden="true">⌄</span></summary>
          <div className="wd-tool-menu">
            <p>Change tool</p>
            {tools.map(item => <button key={item.id} type="button" onClick={() => selectTool(item.id)} aria-current={active === item.id ? 'page' : undefined}>
              <ToolIcon icon={item.icon}/><span>{item.name}</span>{active === item.id && <span aria-hidden="true">✓</span>}
            </button>)}
          </div>
        </details>
      </div>
      <div className="web-dashboard-workspace">
        <div className="web-dashboard-input-panel">
          {active === 'image' ? <div className="wd-image-input">
            <label>Choose an image<input type="file" accept="image/*" onChange={event => setImageName(event.target.files?.[0]?.name || '')}/></label>
            {imageName && <p>{imageName}</p>}
          </div> : <div className="web-dashboard-editor-box">
            <textarea aria-label={`${tool.name} text`} placeholder="Paste your text here..." value={draft} onChange={event => { setDrafts(previous => ({ ...previous, [active]: event.target.value })); setNotice('') }} />
            {!draft && <div className="wd-input-actions">
              <button type="button" className="wd-paste" onClick={() => void pasteText()}>▤ <span>Paste from clipboard</span></button>
              <span className="wd-or">OR</span>
              <button type="button" className="wd-sample" onClick={trySample}>▤ <span>Try a sample</span></button>
            </div>}
          </div>}
          <div className="wd-settings">
            <div className="wd-settings-row">
              {toolSettings[active].map(setting => {
                const key = `${active}:${setting.label}`
                return <label key={key}><span className="wd-setting-label">{setting.label}</span>
                  <select aria-label={setting.label} value={settings[key] || setting.options[0]} onChange={event => {
                    const value = event.target.value
                    setSettings(previous => ({ ...previous, [key]: value }))
                  }}>{setting.options.map(option => <option key={option}>{option}</option>)}</select>
                </label>
              })}
            </div>
            <div className="wd-run-row">
              {active !== 'image' && <span>{Math.max(0, 300 - words)} words left</span>}
              <button className="web-dashboard-run" type="button" onClick={() => setNotice('Processing will be added later.')}>{tool.action} <span aria-hidden="true">›</span></button>
            </div>
            {notice && <p className="web-dashboard-notice" role="status">{notice}</p>}
          </div>
        </div>
        <div className="wd-results-column">
          <div className="wd-results-empty">
            <svg viewBox="0 0 110 130" fill="none" aria-hidden="true">
              <rect x="12" y="5" width="86" height="116" rx="9" fill="#e8eef8" stroke="#c5d3e6"/>
              <path d="M25 25h52M25 36h60M25 47h37M25 58h60M25 69h45M25 80h57M25 91h34" stroke="#9eafc6" strokeWidth="5" strokeLinecap="round"/>
              <circle cx="85" cy="101" r="17" fill="#719ee4"/><path d="m77 101 6 6 11-13" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <strong>{active === 'humanizer' ? 'Your humanized text will appear here' : active === 'detector' ? 'Your AI detection results will appear here' : active === 'plagiarism' ? 'Your plagiarism results will appear here' : active === 'grammar' ? 'Your grammar suggestions will appear here' : 'Your image results will appear here'}</strong>
            <p>{active === 'humanizer' ? 'Add your text and press Humanize to get started.' : 'Add your content and run the check to get started.'}</p>
          </div>
        </div>
      </div>
    </section>
    {upgradeOpen && <div className="web-dashboard-dialog-backdrop" onClick={() => setUpgradeOpen(false)}>
      <section className="web-dashboard-dialog" role="dialog" aria-modal="true" aria-label="Upgrade preview" onClick={event => event.stopPropagation()} onKeyDown={event => { if (event.key === 'Escape') setUpgradeOpen(false) }}>
        <h2>Upgrade</h2><p>Upgrade options will be added when this dashboard is connected.</p>
        <button type="button" autoFocus onClick={() => setUpgradeOpen(false)}>Close</button>
      </section>
    </div>}
  </main>
}
