import type { ConnectorInfo } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'
import { useConnectorDetail } from '../hooks/useConnectorDetail'
import { DetailSide } from './DetailSide'
import { DetailsTab } from './DetailsTab'
import { FeaturesTab } from './FeaturesTab'
import { Mark } from './Mark'
import { Setup } from './Setup'

/** A connector's page: add or remove it, set it up, and read what it does. */
export function Detail({
  projectId,
  c,
  all,
  onChange
}: {
  projectId: string
  c: ConnectorInfo
  all: ConnectorInfo[]
  onChange: (list?: ConnectorInfo[]) => void
}): React.JSX.Element {
  const { tab, setTab, setDraft, requires, signIn, act, openLink } = useConnectorDetail({
    projectId,
    c,
    all,
    onChange
  })

  return (
    <>
      <header className="ext-head">
        <Mark c={c} large />
        <div className="ext-meta">
          <div className="ext-title">
            <h2>{c.name}</h2>
            {c.added && <span className="pill in">In this project</span>}
          </div>
          <div className="ext-sub">
            <span>{c.publisher}</span>
            <span className="sep">|</span>
            <span>{c.category}</span>
          </div>
          <p>{c.tagline}</p>
          <div className="ext-actions">
            {c.added ? (
              <Button variant="secondary" onClick={() => act(false)}>
                Remove from project
              </Button>
            ) : (
              <Button onClick={() => act(true)}>Add to project</Button>
            )}
            {!c.added && requires.length > 0 && (
              <span className="muted" style={{ fontSize: 12 }}>
                Also adds {requires.join(', ')}
              </span>
            )}
          </div>
          <Setup projectId={projectId} c={c} onChange={onChange} />
        </div>
      </header>
      <nav className="ext-tabs">
        <span className={cn(tab === 'details' && 'active')} onClick={() => setTab('details')}>
          Details
        </span>
        <span className={cn(tab === 'features' && 'active')} onClick={() => setTab('features')}>
          Features
        </span>
      </nav>
      <div className="ext-body">
        <div className="ext-main">
          {tab === 'details' ? <DetailsTab c={c} setDraft={setDraft} /> : <FeaturesTab c={c} />}
        </div>
        <DetailSide c={c} signIn={signIn} openLink={openLink} />
      </div>
    </>
  )
}
