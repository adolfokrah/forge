import { useProjects } from '@renderer/stores/projects'
import { useUi } from '@renderer/stores/ui'

const NO_LINES: string[] = []

/** The project's preview log lines, and whether the panel is open. */
export function useLogsPanel(projectId: string): {
  lines: string[]
  open: boolean
  toggle: () => void
} {
  const lines = useProjects((s) => s.logs[projectId] ?? NO_LINES)
  const open = useUi((s) => s.logsOpen)
  const toggle = useUi((s) => s.toggleLogs)
  return { lines, open, toggle }
}
