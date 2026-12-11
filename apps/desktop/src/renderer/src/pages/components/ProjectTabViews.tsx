import { lazy, Suspense } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import { PreviewPane } from '@renderer/features/preview/PreviewPane'
import { HistoryView } from '@renderer/features/history/HistoryView'
import { ConnectorsView } from '@renderer/features/connectors/ConnectorsView'
import { NeonView } from '@renderer/features/neon/NeonView'
import { AnalyticsView } from '@renderer/features/hosting/AnalyticsView'
import { ArtifactsView } from '@renderer/features/artifacts/ArtifactsView'
import type { Tab } from '../lib/project-tabs'

// Monaco is large; load it the first time someone opens the Code tab.
const CodeView = lazy(() =>
  import('@renderer/features/code/CodeView').then((m) => ({ default: m.CodeView }))
)

/** The body under the project's tab bar: the open tab's view, and the ones kept mounted. */
export function ProjectTabViews({
  projectId,
  tab,
  codeOpened,
  artifactsOpened,
  hasNeon,
  isLive,
  connectorsOpen,
  connectorFocus
}: {
  projectId: string
  tab: Tab
  codeOpened: boolean
  artifactsOpened: boolean
  hasNeon: boolean
  isLive: boolean
  connectorsOpen: boolean
  connectorFocus: string | null
}): React.JSX.Element {
  return (
    <>
      {/* The preview stays mounted so the site keeps its state while you read code. */}
      <PreviewPane projectId={projectId} hidden={tab !== 'preview'} />
      {artifactsOpened && (
        <div className="tab-view active" hidden={tab !== 'artifacts'}>
          <ArtifactsView projectId={projectId} active={tab === 'artifacts'} />
        </div>
      )}
      {codeOpened && (
        <div className="tab-view active" hidden={tab !== 'code'}>
          <Suspense
            fallback={
              <div className="preview-empty">
                <div>
                  <Icon name="loading" spin /> Opening the code…
                </div>
              </div>
            }
          >
            <CodeView projectId={projectId} />
          </Suspense>
        </div>
      )}
      {tab === 'history' && (
        <div className="tab-view active">
          <HistoryView projectId={projectId} />
        </div>
      )}
      {tab === 'neon' && hasNeon && (
        <div className="tab-view active">
          <NeonView projectId={projectId} />
        </div>
      )}
      {tab === 'analytics' && isLive && (
        <div className="tab-view active">
          <AnalyticsView projectId={projectId} />
        </div>
      )}
      {tab === 'connectors' && connectorsOpen && (
        <div className="tab-view active">
          <ConnectorsView
            key={connectorFocus ?? 'all'}
            projectId={projectId}
            focus={connectorFocus}
          />
        </div>
      )}
    </>
  )
}
