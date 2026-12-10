import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useHostingStatus } from '@renderer/queries/hosting'
import { useConnectorList } from '@renderer/queries/connectors'
import { useDefaultLayout, usePanelRef } from 'react-resizable-panels'
import { Icon } from '@renderer/components/ui/Icon'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup
} from '@renderer/components/ui/resizable'
import { ChatPane } from '@renderer/features/chat/ChatPane'
import { PreviewPane } from '@renderer/features/preview/PreviewPane'
import { LogsPanel } from '@renderer/features/logs/LogsPanel'
import { HistoryView } from '@renderer/features/history/HistoryView'
import { useUi } from '@renderer/stores/ui'
import { useChat } from '@renderer/stores/chat'
import { cn } from '@renderer/lib/cn'
import { GitHubBar } from '@renderer/features/github/GitHubBar'
import { PublishButton } from '@renderer/features/hosting/PublishButton'
import { ConnectorsView } from '@renderer/features/connectors/ConnectorsView'
import { NeonView } from '@renderer/features/neon/NeonView'
import { useNeonRefresh } from '@renderer/lib/query'
import { AnalyticsView } from '@renderer/features/hosting/AnalyticsView'
import { newestVersion, newVersionCount, useVersions } from '@renderer/queries/history'
import { ArtifactsView } from '@renderer/features/artifacts/ArtifactsView'
import { useArtifacts } from '@renderer/queries/artifacts'
import { useChatTarget } from '@renderer/features/chat/composerOptions'

// Monaco is large; load it the first time someone opens the Code tab.
const CodeView = lazy(() =>
  import('@renderer/features/code/CodeView').then((m) => ({ default: m.CodeView }))
)

type Tab = 'preview' | 'artifacts' | 'code' | 'history' | 'neon' | 'analytics' | 'connectors'

const TABS: {
  id: Exclude<Tab, 'connectors' | 'neon' | 'analytics'>
  icon: string
  label: string
}[] = [
  { id: 'preview', icon: 'browser', label: 'Preview' },
  { id: 'artifacts', icon: 'layout', label: 'Artifacts' },
  { id: 'code', icon: 'code', label: 'Code' },
  { id: 'history', icon: 'history', label: 'History' }
]

export function ProjectPage({ projectId }: { projectId: string }): React.JSX.Element {
  // Keeps the Neon tab's cached data fresh even while another tab is showing.
  useNeonRefresh(projectId)
  // Remembers the chat width across launches, like VS Code's sidebar.
  const layout = useDefaultLayout({ id: 'forge.workspace', storage: localStorage })
  const chatPanel = usePanelRef()
  const { chatHidden, connectorsRequest, tabRequest } = useUi()
  // The Analytics tab exists only while the site is published on Forge hosting.
  const isLive = !!useHostingStatus(projectId)?.site
  // The Neon tab (database and storage) exists only in projects with Neon added.
  const connectors = useConnectorList(projectId)
  const hasNeon = !!connectors?.some((c) => c.id === 'neon' && c.added)
  const connectorCount = connectors?.filter((c) => c.added).length ?? 0
  const [tab, setTab] = useState<Tab>('preview')
  // History's badge: versions saved since the person last looked (cleared by opening it).
  const versions = useVersions(projectId)
  const seen = useUi((s) => s.historySeen[projectId])
  const seeHistory = useUi((s) => s.seeHistory)
  const newCount = tab === 'history' ? 0 : newVersionCount(versions, seen)
  useEffect(() => {
    if (versions && (seen === undefined || tab === 'history'))
      seeHistory(projectId, newestVersion(versions))
  }, [versions, seen, tab, projectId, seeHistory])
  // Keep the Code tab mounted once opened, so open files and scroll survive tab switches.
  const [codeOpened, setCodeOpened] = useState(false)
  // Artifacts too: the board keeps where you were looking.
  const [artifactsOpened, setArtifactsOpened] = useState(false)
  const setTarget = useChatTarget((s) => s.setTarget)
  // Artifacts' badge: frames the AI sketched since the person last looked at the board.
  const frameCount = useArtifacts(projectId)?.frames.length
  const [framesSeen, setFramesSeen] = useState<number | null>(null)
  useEffect(() => {
    if (frameCount === undefined) return
    if (framesSeen === null || tab === 'artifacts' || frameCount < framesSeen) {
      const t = setTimeout(() => setFramesSeen(frameCount), 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [frameCount, framesSeen, tab])
  const newFrames = framesSeen === null || frameCount === undefined ? 0 : frameCount - framesSeen
  // Settings opens like a VS Code editor tab: it appears when opened and can be closed.
  const [connectorsOpen, setConnectorsOpen] = useState(false)
  const [connectorFocus, setConnectorFocus] = useState<string | null>(null)
  const seenConnectors = useRef(connectorsRequest.n)

  const show = (t: Tab): void => {
    setTab(t)
    if (t === 'code') setCodeOpened(true)
    if (t === 'artifacts') setArtifactsOpened(true)
    // The chat follows: messages from Artifacts sketch frames, from the Preview change the site.
    if (t === 'artifacts' || t === 'preview')
      setTarget(projectId, t === 'artifacts' ? 'artifacts' : 'site')
  }

  // When the AI starts sketching frames during a reply, the board opens to show them.
  const chatId = useChat((s) => s.currentChat[projectId])
  const replying = useChat((s) => {
    const m = chatId ? s.messages[chatId]?.at(-1) : undefined
    return m?.role === 'assistant' && m.status === 'working'
  })
  const lastCount = useRef(frameCount)
  useEffect(() => {
    const before = lastCount.current
    lastCount.current = frameCount
    if (
      replying &&
      before !== undefined &&
      frameCount !== undefined &&
      frameCount > before &&
      tab !== 'artifacts'
    ) {
      const t = setTimeout(() => show('artifacts'), 0)
      return () => clearTimeout(t)
    }
    return undefined
  }, [frameCount]) // eslint-disable-line react-hooks/exhaustive-deps

  // The title bar's plug (or a chat suggestion) asks for the Connectors tab.
  useEffect(() => {
    if (connectorsRequest.n === seenConnectors.current) return
    seenConnectors.current = connectorsRequest.n
    const t = setTimeout(() => {
      setConnectorsOpen(true)
      setConnectorFocus(connectorsRequest.id)
      setTab('connectors')
    }, 0)
    return () => clearTimeout(t)
  }, [connectorsRequest])

  // The command palette's "View: …" commands.
  const seenTab = useRef(tabRequest.n)
  useEffect(() => {
    if (tabRequest.n === seenTab.current) return
    seenTab.current = tabRequest.n
    const t = setTimeout(() => {
      show(tabRequest.tab)
    }, 0)
    return () => clearTimeout(t)
  }, [tabRequest]) // eslint-disable-line react-hooks/exhaustive-deps

  // The title bar's chat toggle collapses or restores the chat panel.
  useEffect(() => {
    const p = chatPanel.current
    if (!p) return
    if (chatHidden && !p.isCollapsed()) p.collapse()
    if (!chatHidden && p.isCollapsed()) p.expand()
  }, [chatHidden, chatPanel])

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
          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <div
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={cn('tab', tab === t.id && 'active')}
                onClick={() => show(t.id)}
              >
                <Icon name={t.icon} />
                {t.label}
                {t.id === 'artifacts' && newFrames > 0 && (
                  <span className="badge" title={`${newFrames} new frames since you last looked`}>
                    {newFrames}
                  </span>
                )}
                {t.id === 'history' && newCount > 0 && (
                  <span className="badge" title={`${newCount} new since you last looked`}>
                    {newCount}
                  </span>
                )}
              </div>
            ))}
            {hasNeon && (
              <div
                role="tab"
                aria-selected={tab === 'neon'}
                className={cn('tab', tab === 'neon' && 'active')}
                onClick={() => show('neon')}
              >
                <Icon name="database" />
                Neon
              </div>
            )}
            {isLive && (
              <div
                role="tab"
                aria-selected={tab === 'analytics'}
                className={cn('tab', tab === 'analytics' && 'active')}
                onClick={() => show('analytics')}
              >
                <Icon name="graph-line" />
                Analytics
              </div>
            )}
            {connectorsOpen && (
              <div
                role="tab"
                aria-selected={tab === 'connectors'}
                className={cn('tab', tab === 'connectors' && 'active')}
                onClick={() => show('connectors')}
              >
                <Icon name="plug" />
                Connectors
                {connectorCount > 0 && <span className="badge">{connectorCount}</span>}
                <button
                  type="button"
                  className="tab-close"
                  title="Close"
                  onClick={(e) => {
                    e.stopPropagation()
                    setConnectorsOpen(false)
                    if (tab === 'connectors') setTab('preview')
                  }}
                >
                  <Icon name="close" size={12} />
                </button>
              </div>
            )}
            <div className="fill" />
            {/* Publishing and GitHub are about the live site: only next to its Preview.
                Kept mounted (hidden) so a publish in progress carries on. */}
            <div
              className="tabs-actions"
              style={tab === 'preview' ? undefined : { display: 'none' }}
            >
              <PublishButton projectId={projectId} />
              <GitHubBar projectId={projectId} />
            </div>
          </div>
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
          <LogsPanel projectId={projectId} />
        </main>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
