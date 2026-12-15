import { useAskForgeToFix } from '@renderer/hooks/useAskForgeToFix'
import { useUi } from '@renderer/stores/ui'

/** The error bar's actions: hand the error to the AI, or open the logs to see the details. */
export function usePreviewErrorBar(
  projectId: string,
  message: string,
  logs: () => string
): { canAsk: boolean; fix: () => void; showDetails: () => void } {
  const { askToFix, canAsk } = useAskForgeToFix(projectId)
  const logsOpen = useUi((s) => s.logsOpen)
  const toggleLogs = useUi((s) => s.toggleLogs)
  return {
    canAsk,
    fix: () => askToFix(message, logs()),
    showDetails: () => !logsOpen && toggleLogs()
  }
}
