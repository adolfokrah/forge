import { Icon } from '@renderer/components/ui/Icon'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import { Tabs, TabsList } from '@renderer/components/ui/tabs'
import { GitHubBar } from '@renderer/features/github/GitHubBar'
import { PublishButton } from '@renderer/features/hosting/PublishButton'
import { cn } from '@renderer/lib/cn'
import { usePanelToggles } from '../hooks/usePanelToggles'
import { useSiteTabs } from '../hooks/useSiteTabs'
import { TOOL_TABS, type Tab, type ToolTab } from '../lib/project-tabs'
import { ROW_ICON_BUTTON } from '../lib/pane-classes'
import { PaneTab } from './PaneTab'
import { NewTabButton } from './NewTabButton'

/**
 * The pane's one row of browser-style tabs (frames split-*: .tabs): the site and the pages
 * it opened, then the tool tabs (Code, History…), "+"; at the right the logs toggle, Save
 * and Publish. The row is also where the window is dragged from.
 */
export function ProjectTabBar({
  projectId,
  tab,
  show,
  tools,
  closed,
  closeTool,
  newFrames,
  newCount
}: {
  projectId: string
  tab: Tab
  show: (t: Tab) => void
  /** The tool tabs in the row. */
  tools: ToolTab[]
  /** The tool tabs "+" can bring back. */
  closed: ToolTab[]
  closeTool: (t: ToolTab) => void
  newFrames: number
  newCount: number
}): React.JSX.Element {
  const { logsOpen, toggleLogs, chatHidden, showChat } = usePanelToggles()
  const site = useSiteTabs(show)
  const value = tab === 'preview' ? `site-${site.active}` : tab
  const badges: Partial<Record<ToolTab, number>> = { artifacts: newFrames, history: newCount }

  return (
    <div className="app-drag flex h-[42px] min-w-0 flex-none items-center gap-2 pr-[calc(10px+var(--window-controls))] pl-[10px]">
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
      <Tabs
        value={value}
        onValueChange={(v) =>
          v.startsWith('site-') ? site.pick(Number(v.slice(5))) : show(v as ToolTab)
        }
        className="min-w-0 flex-[0_1_auto] flex-row gap-0 overflow-hidden"
      >
        <TabsList
          variant="line"
          aria-label="Project tabs"
          className="h-auto min-w-0 justify-start gap-[2px] overflow-hidden rounded-none p-0 group-data-[orientation=horizontal]/tabs:h-[30px]"
        >
          {/* Before the preview starts there are no browser tabs yet: the site's tab stands in. */}
          {(site.tabs.length ? site.tabs : [null]).map((t) => (
            <PaneTab
              key={t?.id ?? 'site'}
              value={`site-${t?.id ?? site.active}`}
              selected={tab === 'preview' && (!t || t.id === site.active)}
              icon={
                <Icon
                  name={t?.loading ? 'loading' : !t || t.site ? 'browser' : 'globe'}
                  spin={t?.loading}
                />
              }
              label={site.labelOf(t)}
              title={t?.url}
              onClose={t && !t.site ? () => site.close(t.id) : undefined}
            />
          ))}
          {TOOL_TABS.filter((t) => tools.includes(t.id)).map((t) => (
            <PaneTab
              key={t.id}
              value={t.id}
              tool
              selected={tab === t.id}
              icon={<Icon name={t.icon} />}
              label={t.label}
              badge={
                !!badges[t.id] && (
                  <Badge
                    data-testid="tab-badge"
                    title={`${badges[t.id]} new since you last looked`}
                    className="h-4 min-w-4 px-1 text-[11.5px] font-semibold"
                  >
                    {badges[t.id]}
                  </Badge>
                )
              }
              onClose={() => closeTool(t.id)}
            />
          ))}
        </TabsList>
      </Tabs>
      <NewTabButton
        closed={closed}
        canBrowse={site.tabs.length > 0}
        openBrowserTab={site.openNew}
        openTool={show}
      />
      <span className="min-w-0 flex-1" />
      <div className="flex flex-none items-center gap-[6px]">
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
        <GitHubBar projectId={projectId} />
        <PublishButton projectId={projectId} openAnalytics={() => show('analytics')} />
      </div>
    </div>
  )
}
