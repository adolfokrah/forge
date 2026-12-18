import { useUi } from '@renderer/stores/ui'

/** The project's panel toggles beside its tabs: the logs below, the chat once hidden, and hiding the panel. */
export function usePanelToggles(): {
  logsOpen: boolean
  toggleLogs: () => void
  chatHidden: boolean
  showChat: () => void
  hidePane: () => void
} {
  const { logsOpen, toggleLogs, chatHidden, toggleChat, togglePane } = useUi()
  return { logsOpen, toggleLogs, chatHidden, showChat: toggleChat, hidePane: togglePane }
}
