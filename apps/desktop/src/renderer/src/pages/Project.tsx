import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { ChatPane } from '@renderer/features/chat/ChatPane'
import { LogsPanel } from '@renderer/features/logs/LogsPanel'
import { cn } from '@renderer/lib/cn'
import { useProjectTabs } from './hooks/useProjectTabs'
import { useOptionalTabs } from './hooks/useOptionalTabs'
import { useHistoryBadge } from './hooks/useHistoryBadge'
import { useArtifactsBadge } from './hooks/useArtifactsBadge'
import { useOpenBoardOnSketch } from './hooks/useOpenBoardOnSketch'
import { useWorkspacePanels } from './hooks/useWorkspacePanels'
import { ProjectTabBar } from './components/ProjectTabBar'
import { ProjectTabViews } from './components/ProjectTabViews'

/** An open project: the chat on the left, the editor tabs (Preview, Code, History…) on the right. */
export function ProjectPage({ projectId }: { projectId: string }): React.JSX.Element {
  const { layout, chatPanel, chatHidden } = useWorkspacePanels()
  const { isLive, hasNeon, connectorCount } = useOptionalTabs(projectId)
  const tabs = useProjectTabs(projectId)
  const { tab, show } = tabs
  const { newCount } = useHistoryBadge(projectId, tab)
  const { frameCount, newFrames } = useArtifactsBadge(projectId, tab)
  useOpenBoardOnSketch(projectId, frameCount, tab, show)

  return (
    <ResizablePanelGroup orientation="horizontal" className="workspace" {...layout}>
      <ResizablePanel
        id="chat"
        panelRef={chatPanel}
        defaultSize={380}
        minSize={280}
        maxSize="60%"
        collapsible
        collapsedSize={0}
      >
        <ChatPane projectId={projectId} />
      </ResizablePanel>
      <ResizableHandle className={cn(chatHidden && 'sash-hidden')} />
      <ResizablePanel id="editor" minSize={360}>
        <main className="editor-group">
          <ProjectTabBar
            projectId={projectId}
            tab={tab}
            show={show}
            newFrames={newFrames}
            newCount={newCount}
            hasNeon={hasNeon}
            isLive={isLive}
            connectorsOpen={tabs.connectorsOpen}
            connectorCount={connectorCount}
            closeConnectors={tabs.closeConnectors}
          />
          <ProjectTabViews
            projectId={projectId}
            tab={tab}
            codeOpened={tabs.codeOpened}
            artifactsOpened={tabs.artifactsOpened}
            hasNeon={hasNeon}
            isLive={isLive}
            connectorsOpen={tabs.connectorsOpen}
            connectorFocus={tabs.connectorFocus}
          />
          <LogsPanel projectId={projectId} />
        </main>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
