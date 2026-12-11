import type { ConnectorInfo } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { Mark } from '@renderer/features/connectors/components/Mark'
import { DetailsTab } from '@renderer/features/connectors/components/DetailsTab'
import { FeaturesTab } from '@renderer/features/connectors/components/FeaturesTab'
import { DetailSide } from '@renderer/features/connectors/components/DetailSide'
import { NOOP } from '../../lib/demo-connectors'
import { CxSignIn } from './CxSignIn'

/** A connector's page, drawn with the tab's own Details, Features and side panel. */
export function CxDetail({
  c,
  tab,
  signingIn
}: {
  c: ConnectorInfo
  tab: 'details' | 'features'
  signingIn: boolean
}): React.JSX.Element {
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
            <span className={cn('btn', c.added && 'secondary')}>
              {c.added ? 'Remove from project' : 'Add to project'}
            </span>
          </div>
          {c.added && c.oauth && <CxSignIn c={c} busy={signingIn} />}
        </div>
      </header>
      <nav className="ext-tabs">
        <span className={cn(tab === 'details' && 'active')}>Details</span>
        <span className={cn(tab === 'features' && 'active')}>Features</span>
      </nav>
      <div className="ext-body">
        <div className="ext-main">
          {tab === 'details' ? <DetailsTab c={c} setDraft={NOOP} /> : <FeaturesTab c={c} />}
        </div>
        <DetailSide c={c} signIn={`Your ${c.name} account`} openLink={NOOP} />
      </div>
    </>
  )
}
