import { useMemo, useState } from 'react'
import { useProject } from '@renderer/queries/projects'
import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'
import { useHostingStatus } from '@renderer/queries/hosting'
import { splitPhoneLogs } from '@shared/phone-logs'

const NO_LINES: string[] = []

/** Which log the panel shows: the preview server's, the phone app's, or the live site's. */
export type LogsTab = 'preview' | 'phone' | 'site'

/** The project's preview log lines, whether the panel is open, and which tab is showing. */
export function useLogsPanel(projectId: string): {
  /** The preview server's lines (for a phone app, without the phone's). */
  lines: string[]
  /** What the app on the phone logged (phone apps only). */
  phoneLines: string[]
  open: boolean
  toggle: () => void
  tab: LogsTab
  setTab: (tab: LogsTab) => void
  /** The project has a live site, so there is a live log to show. */
  published: boolean
  /** A phone app: its log splits into the server's and the phone's. */
  isPhoneApp: boolean
} {
  const all = useProjects((s) => s.logs[projectId] ?? NO_LINES)
  const open = useUi((s) => s.logsOpen)
  const toggle = useUi((s) => s.toggleLogs)
  const published = !!useHostingStatus(projectId)?.site
  const isPhoneApp = useProject(projectId)?.kind === 'mobile'
  const split = useMemo(
    () => (isPhoneApp ? splitPhoneLogs(all) : { server: all, phone: NO_LINES }),
    [all, isPhoneApp]
  )
  const [chosen, setTab] = useState<LogsTab>('preview')
  // A site that was unpublished has nothing live to show any more.
  const tab =
    (chosen === 'site' && !published) || (chosen === 'phone' && !isPhoneApp) ? 'preview' : chosen
  return {
    lines: split.server,
    phoneLines: split.phone,
    open,
    toggle,
    tab,
    setTab,
    published,
    isPhoneApp
  }
}
