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
import { ProjectSettingsView } from '@renderer/features/settings/ProjectSettingsView'
import { useUi } from '@renderer/stores/ui'
import { cn } from '@renderer/lib/cn'
import { GitHubBar } from '@renderer/features/github/GitHubBar'
import { PublishButton } from '@renderer/features/hosting/PublishButton'
import { ConnectorsView } from '@renderer/features/connectors/ConnectorsView'
import { BillingView } from '@renderer/features/hosting/BillingView'
import { NeonView } from '@renderer/features/neon/NeonView'
import { useNeonRefresh } from '@renderer/lib/query'
import { AnalyticsView } from '@renderer/features/hosting/AnalyticsView'
import { newestVersion, newVersionCount, useVersions } from '@renderer/queries/history'

// Monaco is large; load it the first time someone opens the Code tab.
const CodeView = lazy(() =>
  import('@renderer/features/code/CodeView').then((m) => ({ default: m.CodeView }))
)

type Tab =
  'preview' | 'code' | 'history' | 'neon' | 'analytics' | 'settings' | 'connectors' | 'billing'

const TABS: {
  id: Exclude<Tab, 'settings' | 'connectors' | 'neon' | 'analytics' | 'billing'>
  icon: string
  label: string
}[] = [
  { id: 'preview', icon: 'browser', label: 'Preview' },
  { id: 'code', icon: 'code', label: 'Code' },
  { id: 'history', icon: 'history', label: 'History' }
]

export function ProjectPage({ projectId }: { projectId: string }): React.JSX.Element {
  // Keeps the Neon tab's cached data fresh even while another tab is showing.
  useNeonRefresh(projectId)
  // Remembers the chat width across launches, like VS Code's sidebar.
  const layout = useDefaultLayout({ id: 'forge.workspace', storage: localStorage })
  const chatPanel = usePanelRef()
  const { chatHidden, settingsRequest, connectorsRequest, tabRequest } = useUi()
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
  // Settings opens like a VS Code editor tab: it appears when opened and can be closed.
  const [settingsOpen, setSettingsOpen] = useState(false)
  const seenRequest = useRef(settingsRequest)
  const [connectorsOpen, setConnectorsOpen] = useState(false)
  const [connectorFocus, setConnectorFocus] = useState<string | null>(null)
  const seenConnectors = useRef(connectorsRequest.n)

  const show = (t: Tab): void => {
    setTab(t)
    if (t === 'code') setCodeOpened(true)
  }

  // The title bar's gear asks for the Settings tab.
  useEffect(() => {
    if (settingsRequest === seenRequest.current) return
    seenRequest.current = settingsRequest
    const t = setTimeout(() => {
      setSettingsOpen(true)
      setTab('settings')
    }, 0)
    return () => clearTimeout(t)
  }, [settingsRequest])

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

  // Hosting & billing opens as its own tab (site menu, publish, ⌘K); closing it clears the request.
  const billing = useUi((s) => s.billing)
  const seenBilling = useRef(billing?.n ?? 0)
  useEffect(() => {
    if (!billing || billing.n === seenBilling.current) return
    seenBilling.current = billing.n
    const t = setTimeout(() => setTab('billing'), 0)
    return () => clearTimeout(t)
  }, [billing])

  // The command palette's "View: …" commands.
  const seenTab = useRef(tabRequest.n)
  useEffect(() => {
    if (tabRequest.n === seenTab.current) return
    seenTab.current = tabRequest.n
    const t = setTimeout(() => {
      setTab(tabRequest.tab)
      if (tabRequest.tab === 'code') setCodeOpened(true)
    }, 0)
    return () => clearTimeout(t)
  }, [tabRequest])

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
            {settingsOpen && (
              <div
                role="tab"
                aria-selected={tab === 'settings'}
                className={cn('tab', tab === 'settings' && 'active')}
                onClick={() => show('settings')}
              >
                <Icon name="settings-gear" />
                Settings
                <button
                  type="button"
                  className="tab-close"
                  title="Close"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSettingsOpen(false)
                    if (tab === 'settings') setTab('preview')
                  }}
                >
                  <Icon name="close" size={12} />
                </button>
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
            {billing && (
              <div
                role="tab"
                aria-selected={tab === 'billing'}
                className={cn('tab', tab === 'billing' && 'active')}
                onClick={() => show('billing')}
              >
                <Icon name="credit-card" />
                Billing
                <button
                  type="button"
                  className="tab-close"
                  title="Close"
                  onClick={(e) => {
                    e.stopPropagation()
                    useUi.getState().closeBilling()
                    if (tab === 'billing') setTab('preview')
                  }}
                >
                  <Icon name="close" size={12} />
                </button>
              </div>
            )}
            <div className="fill" />
            <div className="tabs-actions">
              <PublishButton projectId={projectId} />
              <GitHubBar projectId={projectId} />
            </div>
          </div>
          {/* The preview stays mounted so the site keeps its state while you read code. */}
          <PreviewPane projectId={projectId} hidden={tab !== 'preview'} />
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
          {tab === 'settings' && settingsOpen && (
            <div className="tab-view active">
              <ProjectSettingsView projectId={projectId} />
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
          {tab === 'billing' && billing && (
            <div className="tab-view active">
              <BillingView key={billing.n} billing={billing} />
            </div>
          )}
          <LogsPanel projectId={projectId} />
        </main>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
