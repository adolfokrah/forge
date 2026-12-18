import { lazy, Suspense } from 'react'
import { Spinner } from '@renderer/components/ui/spinner'
import { PreviewPane } from '@renderer/features/preview/PreviewPane'
import { HistoryView } from '@renderer/features/history/HistoryView'
import { AnalyticsView } from '@renderer/features/hosting/AnalyticsView'
import { ArtifactsView } from '@renderer/features/artifacts/ArtifactsView'
import { MotionView } from '@renderer/features/motion/MotionView'
import type { Tab } from '../lib/project-tabs'
import type { NewTabOption } from '../hooks/useNewTabOptions'
import { NewTabList } from './NewTabList'
import { WELL } from '../lib/pane-classes'

// Monaco is large; load it the first time someone opens the Code tab.
const CodeView = lazy(() =>
  import('@renderer/features/code/CodeView').then((m) => ({ default: m.CodeView }))
)
// xterm loads the first time someone opens the Terminal tab.
const TerminalView = lazy(() =>
  import('@renderer/features/terminal/TerminalView').then((m) => ({ default: m.TerminalView }))
)

/** The body under the pane's tab row: the open tab's view in its well, and the ones kept mounted. */
export function ProjectTabViews({
  projectId,
  tab,
  empty,
  newTabs,
  terminalId,
  codeOpened,
  artifactsOpened,
  motionOpened,
  isLive
}: {
  projectId: string
  tab: Tab
  /** Nothing to show: the list of tabs to open takes the pane. */
  empty: boolean
  newTabs: NewTabOption[]
  /** The terminal tab showing (the Terminal view draws it). */
  terminalId: string | null
  codeOpened: boolean
  artifactsOpened: boolean
  motionOpened: boolean
  isLive: boolean
}): React.JSX.Element {
  return (
    <>
      {/* The preview stays mounted so the site keeps its state while you read code. */}
      {empty && <NewTabList options={newTabs} />}
      <PreviewPane projectId={projectId} hidden={empty || tab !== 'preview'} />
      {artifactsOpened && (
        <div className={WELL} hidden={empty || tab !== 'artifacts'}>
          <ArtifactsView projectId={projectId} active={tab === 'artifacts'} />
        </div>
      )}
      {motionOpened && (
        <div className={WELL} hidden={empty || tab !== 'motion'}>
          <MotionView projectId={projectId} active={tab === 'motion'} />
        </div>
      )}
      {codeOpened && (
        <div className={WELL} hidden={empty || tab !== 'code'}>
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
      {/* Only while it shows: terminals keep running, and draw their output again. */}
      {!empty && tab === 'terminal' && terminalId && (
        <div className={WELL}>
          <Suspense fallback={null}>
            <TerminalView sessionId={terminalId} />
          </Suspense>
        </div>
      )}
      {!empty && tab === 'history' && (
        <div className={WELL}>
          <HistoryView projectId={projectId} />
        </div>
      )}
      {!empty && tab === 'analytics' && isLive && (
        <div className={WELL}>
          <AnalyticsView projectId={projectId} />
        </div>
      )}
    </>
  )
}
