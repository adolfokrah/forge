import { useUi } from '@renderer/stores/ui'

/** The project's panel toggles beside its tabs: the logs below, and the chat once hidden. */
export function usePanelToggles(): {
  logsOpen: boolean
  toggleLogs: () => void
  chatHidden: boolean
  showChat: () => void
} {
  const { logsOpen, toggleLogs, chatHidden, toggleChat } = useUi()
  return { logsOpen, toggleLogs, chatHidden, showChat: toggleChat }
}
