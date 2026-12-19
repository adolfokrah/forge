import { useState } from 'react'
import { MOCK_FRAMES } from '../../content/app-mock'
import { FrameSketch } from './FrameSketch'
import { PagePicker } from './PagePicker'
import { CursorIcon, DrawIcon, HandIcon, NoteIcon } from './mock-icons'

const TOOLS = [
  { name: 'Select', icon: CursorIcon },
  { name: 'Hand', icon: HandIcon },
  { name: 'Note', icon: NoteIcon },
  { name: 'Draw', icon: DrawIcon }
]

/** The Design tab: three hero options side by side. Pick one, then build it or ask about it. */
export function MockBoard({
  onBuild,
  onAsk
}: {
  onBuild: (frame: string) => void
  onAsk: (frame: string) => void
}): React.JSX.Element {
  const [picked, setPicked] = useState<string>(MOCK_FRAMES[0].name)
  const [tool, setTool] = useState('Select')
  const [zoom, setZoom] = useState(100)
  const zoomBy = (d: number): void => setZoom((z) => Math.max(50, Math.min(150, z + d)))

  return (
    <div className="view bview">
      <div className="board">
        <PagePicker />
        <div className="gl" style={{ left: 24, top: 64 }}>Homepage hero</div>
        {MOCK_FRAMES.map((f, i) => (
          <button
            key={f.name}
            type="button"
            className={`fr ${f.name === picked ? 'pick' : ''}`}
            aria-pressed={f.name === picked}
            style={{ left: 24 + i * 170, top: 88, width: 154, height: 196, zoom: zoom / 100 }}
            onClick={() => setPicked(f.name)}
          >
            <div className="t">{f.name}</div>
            <div className="pg"><FrameSketch kind={f.kind} /></div>
          </button>
        ))}
        <span className="note" style={{ left: 166, top: 100 }}>1</span>
        <div className="seltool">
          <span className="stn">{picked}</span>
          <span className="sd" />
          <span className="sa">Desktop ⌄</span>
          <span className="sa">Phone &amp; tablet</span>
          <button type="button" className="sa" onClick={() => onAsk(picked)}>Ask about it</button>
          <span className="sd" />
          <button type="button" className="btn sm" style={{ height: 28, fontSize: 12, padding: '0 12px' }} onClick={() => onBuild(picked)}>
            Build this
          </button>
        </div>
        <div className="dock">
          {TOOLS.map((t) => (
            <button key={t.name} type="button" className={`dt2 ${t.name === tool ? 'on' : ''}`} aria-label={t.name} aria-pressed={t.name === tool} onClick={() => setTool(t.name)}>
              <t.icon />
            </button>
          ))}
          <span className="sd" />
          <button type="button" className="zm" aria-label="Zoom out" onClick={() => zoomBy(-25)}>−</button>
          <button type="button" className="zm" aria-label="Reset zoom" onClick={() => setZoom(100)}>{zoom}%</button>
          <button type="button" className="zm" aria-label="Zoom in" onClick={() => zoomBy(25)}>＋</button>
        </div>
      </div>
    </div>
  )
}
