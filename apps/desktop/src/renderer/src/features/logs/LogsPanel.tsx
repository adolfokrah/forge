import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@renderer/components/ui/tabs'
import { cn } from '@renderer/lib/cn'
import { useFollowLogs } from './hooks/useFollowLogs'
import { useLogsPanel, type LogsTab } from './hooks/useLogsPanel'
import { useSiteHistory } from './hooks/useSiteHistory'
import { useSiteTail } from './hooks/useSiteTail'
import { SiteLog } from './components/SiteLog'
import { PlainLog } from './components/PlainLog'
import { LogsRangeSelect } from './components/LogsRangeSelect'
import { DOCK_ICON, DOCK_TAB } from './lib/classes'

/**
 * The logs dock under the pane's view (frames split-logs: .logs): the preview server's
 * output, for a phone app what the app on the phone logs, and for a published project the live site's log: the kept entries of the last
 * hour, day or week, then each request as it happens. Newest at the bottom. Opened and
 * closed from the pane's tab row.
 */
export function LogsPanel({ projectId }: { projectId: string }): React.JSX.Element | null {
  const { lines, phoneLines, open, toggle, tab, setTab, published, isPhoneApp } =
    useLogsPanel(projectId)
  const siteActive = open && tab === 'site'
  const site = useSiteTail(projectId, siteActive)
  const history = useSiteHistory(projectId, siteActive)
  const { body } = useFollowLogs(
    tab === 'site' ? site.lines : tab === 'phone' ? phoneLines : lines,
    open
  )

  if (!open) return null
  return (
    <section
      aria-label="Logs"
      className="mx-2 mb-2 flex h-[290px] flex-none flex-col overflow-hidden rounded-[10px] border border-line bg-ink"
    >
      <div className="flex flex-none items-center gap-[2px] border-b border-line px-2 py-[6px]">
        <Tabs value={tab} onValueChange={(v) => setTab(v as LogsTab)} className="flex-row gap-0">
          <TabsList
            variant="line"
            className="h-auto gap-[2px] p-0 group-data-[orientation=horizontal]/tabs:h-auto"
          >
            <TabsTrigger value="preview" className={DOCK_TAB}>
              {isPhoneApp ? 'Server' : 'Logs'}
            </TabsTrigger>
            {isPhoneApp && (
              <TabsTrigger value="phone" className={DOCK_TAB}>
                Phone
              </TabsTrigger>
            )}
            {published && (
              <TabsTrigger value="site" className={DOCK_TAB}>
                <span
                  className={cn(
                    'size-[7px] rounded-full',
                    site.status.state === 'on' ? 'bg-brand' : 'bg-text-faint'
                  )}
                />
                Live site
              </TabsTrigger>
            )}
          </TabsList>
        </Tabs>
        <span className="flex-1" />
        {siteActive && (
          <>
            <LogsRangeSelect hours={history.hours} setHours={history.setHours} />
            <Button
              variant="ghost"
              size="icon"
              title="Clear"
              aria-label="Clear"
              className={DOCK_ICON}
              onClick={site.clear}
            >
              <Icon name="clear-all" />
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="icon"
          title="Hide logs"
          aria-label="Hide logs"
          className={DOCK_ICON}
          onClick={toggle}
        >
          <Icon name="chevron-down" />
        </Button>
      </div>
      <div
        ref={body}
        className="min-h-0 flex-1 overflow-auto px-3 py-2 font-mono text-[12.5px] leading-[1.75] text-text-muted"
      >
        {tab === 'site' ? (
          <SiteLog
            projectId={projectId}
            history={history}
            rangeLabel={history.rangeLabel}
            live={site.lines}
            status={site.status}
          />
        ) : tab === 'phone' ? (
          <PlainLog
            lines={phoneLines}
            empty="Nothing from the phone yet. Open the app on your phone, and what it logs shows here."
          />
        ) : (
          <PlainLog lines={lines} empty="Nothing here yet." />
        )}
      </div>
    </section>
  )
}
