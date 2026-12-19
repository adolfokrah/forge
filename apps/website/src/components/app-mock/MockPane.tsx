import { useState } from 'react'
import type { MockTab } from '../../content/app-mock'
import { MockBoard } from './MockBoard'
import { MockPreview } from './MockPreview'
import { Chevron, GitHubMark, GlobeIcon, GridIcon } from './mock-icons'

/** The right side: the site's tab and the Design tab, plus Save and Publish. */
export function MockPane({
  tab,
  setTab,
  onBuild,
  onAsk
}: {
  tab: MockTab
  setTab: (tab: MockTab) => void
  onBuild: (frame: string) => void
  onAsk: (frame: string) => void
}): React.JSX.Element {
  const [pubOpen, setPubOpen] = useState(false)
  const [published, setPublished] = useState(false)
  const show = (t: MockTab): void => {
    setTab(t)
    setPubOpen(false)
  }

  return (
    <section className="pane">
      <div className="tabs">
        <div className="bts" role="tablist">
          <button type="button" className={`bt ${tab === 'preview' ? 'on' : ''}`} role="tab" aria-selected={tab === 'preview'} onClick={() => show('preview')}>
            <img src="/logo.png" alt="" /><span className="bl">Ama’s bakery</span>
          </button>
          <button type="button" className={`bt tool ${tab === 'design' ? 'on' : ''}`} role="tab" aria-selected={tab === 'design'} onClick={() => show('design')}>
            <GridIcon /><span className="bl">Design</span>
          </button>
          <span className="bt-add" aria-hidden="true">＋</span>
        </div>
        <span className="sp" />
        <div className="pact">
          <span className="pbtn"><GitHubMark />Save <span className="cnt">3</span><Chevron /></span>
          <button type="button" className="pbtn pub" aria-expanded={pubOpen} onClick={() => setPubOpen(!pubOpen)}>
            <GlobeIcon />Publish<Chevron />
          </button>
        </div>
      </div>

      {pubOpen && (
        <div className="pubpop">
          <b style={{ fontWeight: 500 }}>Publish Ama’s bakery</b>
          <div className="ad">{published && <span className="livedot" />}amas-bakery.forge-app.site</div>
          <button type="button" className="btn sm" onClick={() => setPublished(true)}>{published ? 'Published' : 'Publish'}</button>
          <small style={{ display: 'block', marginTop: 8, color: 'var(--faint)', fontSize: 11.5 }}>
            Free Forge address. Your own domain with Hosting Pro.
          </small>
        </div>
      )}
      {tab === 'preview' ? <MockPreview /> : <MockBoard onBuild={onBuild} onAsk={onAsk} />}
    </section>
  )
}
