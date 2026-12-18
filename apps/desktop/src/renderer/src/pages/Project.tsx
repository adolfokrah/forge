import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { ChatPane } from '@renderer/features/chat/ChatPane'
import { PageCard } from '@renderer/components/layout/PageCard'
import { LogsPanel } from '@renderer/features/logs/LogsPanel'
import { cn } from '@renderer/lib/cn'
import { useProjectTabs } from './hooks/useProjectTabs'
import { useOpensOn } from './hooks/useOpensOn'
import { useEmptyPane } from './hooks/useEmptyPane'
import { useNewTabOptions } from './hooks/useNewTabOptions'
import { useTabShortcuts } from './hooks/useTabShortcuts'
import { useProjectTerminals } from '@renderer/features/terminal/hooks/useProjectTerminals'
import { useProjectPage } from './hooks/useProjectPage'
import { useOptionalTabs } from './hooks/useOptionalTabs'
import { useHistoryBadge } from './hooks/useHistoryBadge'
import { useArtifactsBadge } from './hooks/useArtifactsBadge'
import { usePaneClosedOnOpen } from './hooks/usePaneClosedOnOpen'
import { useShowRunApproval } from './hooks/useShowRunApproval'
import { useWorkspacePanels } from './hooks/useWorkspacePanels'
import { closedToolTabs, shownToolTabs } from './lib/project-tabs'
import { CARD, SASH } from './lib/pane-classes'
import { ProjectTabBar } from './components/ProjectTabBar'
import { ProjectTabViews } from './components/ProjectTabViews'
import { ProjectFullPage } from './components/ProjectFullPage'

/**
 * An open project: the chat, and beside it the pane (closed at first) with its tabs: Design,
 * Motion, the site and other pages, Code, History… Connectors and Neon, opened from the sidebar, take the whole page instead;
 * the chat and pane stay mounted underneath so the preview and the chat keep their state.
 */
export function ProjectPage({ projectId }: { projectId: string }): React.JSX.Element {
  const { layout, chatPanel, groupRef, chatHidden, paneHidden } = useWorkspacePanels()
  usePaneClosedOnOpen(projectId)
  useShowRunApproval(projectId)
  const { isLive, hasNeon } = useOptionalTabs(projectId)
  const opensOn = useOpensOn(projectId)
  const tabs = useProjectTabs(projectId, opensOn)
  const { tab, show } = tabs
  const tools = shownToolTabs(tabs.openTools, isLive)
  const terminals = useProjectTerminals(projectId, tab, show)
  const empty = useEmptyPane({
    tools,
    tab,
    show,
    siteClosed: tabs.siteClosed,
    terminalCount: terminals.sessions.length
  })
  const { options: newTabs, openTab } = useNewTabOptions({
    show,
    siteClosed: tabs.siteClosed,
    openSite: tabs.openSite,
    open: tabs.openTools,
    closed: closedToolTabs(tabs.openTools, isLive),
    openTerminal: terminals.openNew
  })
  useTabShortcuts(openTab)
  const { page } = useProjectPage(projectId)
  const fullPage = page === 'neon' && !hasNeon ? null : page
  const { newCount } = useHistoryBadge(projectId, tab)
  const { newFrames } = useArtifactsBadge(projectId, tab)

  return (
    <>
      {fullPage && (
        <PageCard>
          <ProjectFullPage
            projectId={projectId}
            page={fullPage}
            connectorFocus={tabs.connectorFocus}
          />
        </PageCard>
      )}
      <div className="flex min-h-0 min-w-0 flex-1" hidden={!!fullPage}>
        <ResizablePanelGroup
          orientation="horizontal"
          className="min-h-0 min-w-0 flex-1 p-2 [&>[data-panel]]:overflow-hidden! [&>[data-panel]>div]:overflow-hidden!"
          groupRef={groupRef}
          {...layout}
        >
          <ResizablePanel
            id="chat"
            panelRef={chatPanel}
            defaultSize={424}
            minSize={280}
            maxSize={paneHidden ? '100%' : '60%'}
            collapsible
            collapsedSize={0}
          >
            <div className={CARD}>
              <ChatPane projectId={projectId} />
            </div>
          </ResizablePanel>
          <ResizableHandle
            className={cn(SASH, (chatHidden || paneHidden) && 'pointer-events-none invisible')}
          />
          <ResizablePanel id="editor" minSize={360} collapsible collapsedSize={0}>
            <main className={cn(CARD, 'flex min-h-0 min-w-0 flex-col')}>
              <ProjectTabBar
                projectId={projectId}
                tab={tab}
                show={show}
                siteClosed={tabs.siteClosed}
                closeSite={tabs.closeSite}
                tools={tools}
                newTabs={newTabs}
                terminals={terminals}
                closeTool={tabs.closeTool}
                newFrames={newFrames}
                newCount={newCount}
              />
              <ProjectTabViews
                projectId={projectId}
                tab={tab}
                empty={empty}
                newTabs={newTabs}
                terminalId={terminals.shown}
                codeOpened={tabs.codeOpened}
                artifactsOpened={tabs.artifactsOpened}
                motionOpened={tabs.motionOpened}
                isLive={isLive}
              />
              <LogsPanel projectId={projectId} />
            </main>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </>
  )
}
