import { useState } from 'react'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { useHostingStatus } from '@renderer/queries/hosting'

const NO_LINES: string[] = []

/** Which log the panel shows: the preview server's, or the published site's live one. */
export type LogsTab = 'preview' | 'site'

/** The project's preview log lines, whether the panel is open, and which tab is showing. */
export function useLogsPanel(projectId: string): {
  lines: string[]
  open: boolean
  toggle: () => void
  tab: LogsTab
  setTab: (tab: LogsTab) => void
  /** The project has a live site, so there is a live log to show. */
  published: boolean
} {
  const lines = useProjects((s) => s.logs[projectId] ?? NO_LINES)
  const open = useUi((s) => s.logsOpen)
  const toggle = useUi((s) => s.toggleLogs)
  const published = !!useHostingStatus(projectId)?.site
  const [chosen, setTab] = useState<LogsTab>('preview')
  // A site that was unpublished has nothing live to show any more.
  const tab = chosen === 'site' && !published ? 'preview' : chosen
  return { lines, open, toggle, tab, setTab, published }
}
