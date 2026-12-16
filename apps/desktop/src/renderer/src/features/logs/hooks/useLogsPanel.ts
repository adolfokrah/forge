import { useMemo, useState } from 'react'
import { useProject } from '@renderer/queries/projects'
import { useProjectApps } from '@renderer/queries/mobile'
import { SERVER_TAB, useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { useHostingStatus } from '@renderer/queries/hosting'
import { logTabs, type LogTab } from '../lib/log-tabs'

const NO_STREAMS: Record<string, string[]> = {}

/** The Logs panel: its tabs (one per log stream, plus the phone and the live site), which shows, and open or closed. */
export function useLogsPanel(projectId: string): {
  tabs: LogTab[]
  tab: LogTab
  setTab: (id: string) => void
  open: boolean
  toggle: () => void
} {
  const streams = useProjects((s) => s.logTabs[projectId] ?? NO_STREAMS)
  const open = useUi((s) => s.logsOpen)
  const toggle = useUi((s) => s.toggleLogs)
  const published = !!useHostingStatus(projectId)?.site
  const kind = useProject(projectId)?.kind
  const phone = useProjectApps(projectId)?.phone ?? kind === 'mobile'
  const tabs = useMemo(
    () => logTabs(streams, { phone, published, first: SERVER_TAB }),
    [streams, phone, published]
  )
  const [chosen, setTab] = useState(SERVER_TAB)
  // A tab that went away (the site unpublished) falls back to the first.
  const tab = tabs.find((t) => t.id === chosen) ?? tabs[0]
  return { tabs, tab, setTab, open, toggle }
}
