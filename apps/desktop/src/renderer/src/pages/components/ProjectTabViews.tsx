import { lazy, Suspense } from 'react'
import { Spinner } from '@renderer/components/ui/spinner'
import { PreviewPane } from '@renderer/features/preview/PreviewPane'
import { HistoryView } from '@renderer/features/history/HistoryView'
import { AnalyticsView } from '@renderer/features/hosting/AnalyticsView'
import { ArtifactsView } from '@renderer/features/artifacts/ArtifactsView'
import { MotionView } from '@renderer/features/motion/MotionView'
import type { Tab } from '../lib/project-tabs'
import { WELL } from '../lib/pane-classes'

// Monaco is large; load it the first time someone opens the Code tab.
const CodeView = lazy(() =>
  import('@renderer/features/code/CodeView').then((m) => ({ default: m.CodeView }))
)

/** The body under the pane's tab row: the open tab's view in its well, and the ones kept mounted. */
export function ProjectTabViews({
  projectId,
  tab,
  codeOpened,
  artifactsOpened,
  motionOpened,
  isLive
}: {
  projectId: string
  tab: Tab
  codeOpened: boolean
  artifactsOpened: boolean
  motionOpened: boolean
  isLive: boolean
}): React.JSX.Element {
  return (
    <>
      {/* The preview stays mounted so the site keeps its state while you read code. */}
      <PreviewPane projectId={projectId} hidden={tab !== 'preview'} />
      {artifactsOpened && (
        <div className={WELL} hidden={tab !== 'artifacts'}>
          <ArtifactsView projectId={projectId} active={tab === 'artifacts'} />
        </div>
      )}
      {motionOpened && (
        <div className={WELL} hidden={tab !== 'motion'}>
          <MotionView projectId={projectId} active={tab === 'motion'} />
        </div>
      )}
      {codeOpened && (
        <div className={WELL} hidden={tab !== 'code'}>
          <Suspense
            fallback={
              <div className="flex flex-1 items-center justify-center gap-2 text-[13.5px] text-text-muted">
                <Spinner /> Opening the code…
              </div>
            }
          >
            <CodeView projectId={projectId} />
          </Suspense>
        </div>
      )}
      {tab === 'history' && (
        <div className={WELL}>
          <HistoryView projectId={projectId} />
        </div>
      )}
      {tab === 'analytics' && isLive && (
        <div className={WELL}>
          <AnalyticsView projectId={projectId} />
        </div>
      )}
    </>
  )
}
