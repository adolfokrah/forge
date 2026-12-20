import { Icon } from '@renderer/components/ui/Icon'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import { Tabs, TabsList } from '@renderer/components/ui/tabs'
import { GitHubBar } from '@renderer/features/github/GitHubBar'
import { PublishButton } from '@renderer/features/hosting/PublishButton'
import { MotionActions } from '@renderer/features/motion/components/MotionActions'
import { StoresButton } from '@renderer/features/mobile/components/StoresButton'
import { cn } from '@renderer/lib/cn'
import { usePanelToggles } from '../hooks/usePanelToggles'
import { useSiteTabs } from '../hooks/useSiteTabs'
import { useTabOrder } from '../hooks/useTabOrder'
import { useTabRowScroll } from '../hooks/useTabRowScroll'
import { TOOL_TABS, type Tab, type ToolTab } from '../lib/project-tabs'
import { ROW_ICON_BUTTON } from '../lib/pane-classes'
import { PaneTab } from './PaneTab'
import { TabRowDnd } from './TabRowDnd'
import { NewTabButton } from './NewTabButton'
import type { NewTabOption } from '../hooks/useNewTabOptions'
import type { TerminalSession } from '@shared/models'

/**
 * The pane's one row of browser-style tabs (frames split-*: .tabs): the site and the pages
 * it opened, the terminals, and the tool tabs (Code, History…), in the order they're dragged to; "+"; at the right the logs toggle, Save
 * and Publish (on Motion: New video and Export). The row is also where the window is dragged from.
 */
export function ProjectTabBar({
  projectId,
  tab,
  show,
  tools,
  newTabs,
  terminals,
  closeTool,
  siteClosed,
  closeSite,
  newFrames,
  newCount
}: {
  projectId: string
  tab: Tab
  show: (t: Tab) => void
  /** The tool tabs in the row. */
  tools: ToolTab[]
  /** What "+" can open. */
  newTabs: NewTabOption[]
  /** The project's terminals, each a tab. */
  terminals: {
    sessions: TerminalSession[]
    shown: string | null
    pick: (id: string) => void
    close: (id: string) => void
  }
  closeTool: (t: ToolTab) => void
  /** The site's own tab was closed ("+" brings it back). */
  siteClosed: boolean
  closeSite: (otherTab: number | null) => void
  newFrames: number
  newCount: number
}): React.JSX.Element {
  const { logsOpen, toggleLogs, chatHidden, showChat, hidePane } = usePanelToggles()
  const site = useSiteTabs(show, siteClosed)
  const value =
    tab === 'preview' ? `site-${site.active}` : tab === 'terminal' ? `term-${terminals.shown}` : tab
  const badges: Partial<Record<ToolTab, number>> = { artifacts: newFrames, history: newCount }
  const siteTabs = site.rowTabs
  const toolKeys = TOOL_TABS.filter((t) => tools.includes(t.id)).map((t) => t.id as string)
  // Every tab can be dragged to a new place; the row keeps that order.
  // The site's own tab keeps one key, so it stays put when the preview starts.
  const keyOf = (t: (typeof siteTabs)[number]): string =>
    !t || t.site ? 'site-main' : `site-${t.id}`
  const termKeys = terminals.sessions.map((t) => `term-${t.id}`)
  const order = useTabOrder([...siteTabs.map(keyOf), ...termKeys, ...toolKeys], 'artifacts')
  // Too many tabs to fit: the row scrolls sideways, keeping the one showing in view.
  const rowRef = useTabRowScroll(value)

  return (
    <div
      className={cn(
        'app-drag flex h-[42px] min-w-0 flex-none items-center gap-2 panel-line border-b border-line-faint pr-[calc(10px+var(--window-controls))]',
        // Leftmost once the chat is hidden: room for the sidebar button too.
        chatHidden ? 'pl-[calc(10px+var(--shell-inset))]' : 'pl-[10px]'
      )}
    >
      {chatHidden && (
        <Button
          variant="ghost"
          size="icon"
          title="Show chat"
          aria-label="Show chat"
          className={ROW_ICON_BUTTON}
          onClick={showChat}
        >
          <Icon name="layout-sidebar-left" />
        </Button>
      )}
      <TabRowDnd>
        <Tabs
          value={value}
          onValueChange={(v) =>
            v.startsWith('site-')
              ? site.pick(Number(v.slice(5)))
              : v.startsWith('term-')
                ? terminals.pick(v.slice(5))
                : show(v as ToolTab)
          }
          className="min-w-0 flex-[0_1_auto] flex-row gap-0 overflow-hidden"
        >
          <TabsList
            ref={rowRef}
            variant="line"
            aria-label="Project tabs"
            className="app-no-drag h-auto min-w-0 justify-start gap-[2px] overflow-x-auto overflow-y-hidden rounded-none p-0 [scrollbar-width:none] group-data-[orientation=horizontal]/tabs:h-[30px] [&::-webkit-scrollbar]:hidden"
          >
            {/* Before the preview starts there are no browser tabs yet: the site's tab stands in. */}
            {order.ordered.map((key, index) => {
              const t = siteTabs.find((x) => keyOf(x) === key)
              if (t !== undefined)
                return (
                  <PaneTab
                    key={key}
                    value={`site-${t?.id ?? site.active}`}
                    selected={tab === 'preview' && (!t || t.id === site.active)}
                    icon={<Icon name={t?.loading ? 'loading' : 'globe'} spin={t?.loading} />}
                    label={site.labelOf(t)}
                    title={t?.url}
                    sort={{ id: key, index, move: order.move }}
                    // Every tab closes; the site's comes back from "+".
                    onClose={() => (!t || t.site ? closeSite(site.otherTab) : site.close(t.id))}
                  />
                )
              const term = terminals.sessions.find((x) => `term-${x.id}` === key)
              if (term)
                return (
                  <PaneTab
                    key={key}
                    value={key}
                    tool
                    selected={tab === 'terminal' && term.id === terminals.shown}
                    icon={<Icon name="terminal" />}
                    label={term.name}
                    sort={{ id: key, index, move: order.move }}
                    onClose={() => terminals.close(term.id)}
                  />
                )
              const tool = TOOL_TABS.find((x) => x.id === key)
              if (!tool) return null
              return (
                <PaneTab
                  key={key}
                  value={tool.id}
                  tool
                  selected={tab === tool.id}
                  icon={<Icon name={tool.icon} />}
                  label={tool.label}
                  badge={
                    !!badges[tool.id] && (
                      <Badge
                        data-testid="tab-badge"
                        title={`${badges[tool.id]} new since you last looked`}
                        className="h-4 min-w-4 px-1 text-[11.5px] font-semibold"
                      >
                        {badges[tool.id]}
                      </Badge>
                    )
                  }
                  sort={{ id: key, index, move: order.move }}
                  onClose={() => closeTool(tool.id)}
                />
              )
            })}
          </TabsList>
        </Tabs>
      </TabRowDnd>
      <NewTabButton options={newTabs} />
      <span className="min-w-0 flex-1" />
      <div className="flex flex-none items-center gap-[6px]">
        {site.hasApp && (
          <Button
            variant="ghost"
            size="icon"
            title={logsOpen ? 'Hide logs' : 'Show logs'}
            aria-label={logsOpen ? 'Hide logs' : 'Show logs'}
            aria-pressed={logsOpen}
            className={cn(ROW_ICON_BUTTON, logsOpen && 'bg-ink-3 text-paper')}
            onClick={toggleLogs}
          >
            <Icon name="terminal" />
          </Button>
        )}
        {/* Motion's own buttons take the place of Save and Publish while it shows; a design
            or video project has no site or app to save or publish yet. */}
        {tab === 'motion' ? (
          <MotionActions projectId={projectId} />
        ) : (
          site.hasApp && (
            <>
              <GitHubBar projectId={projectId} />
              {/* A mobile app goes to the App Store and Google Play, a website to the web:
                  Publish shows while the site itself is on screen (the AI can publish from
                  anywhere when asked). */}
              {site.hasPhone && <StoresButton projectId={projectId} />}
              {site.hasWebsite && tab === 'preview' && site.siteShowing && (
                <PublishButton projectId={projectId} openAnalytics={() => show('analytics')} />
              )}
            </>
          )
        )}
        <Button
          variant="ghost"
          size="icon"
          title="Hide panel"
          aria-label="Hide panel"
          className={ROW_ICON_BUTTON}
          onClick={hidePane}
        >
          {/* A panel on the right: the sidebar icon, mirrored. */}
          <Icon name="layout-sidebar-left" className="-scale-x-100" />
        </Button>
      </div>
    </div>
  )
}
