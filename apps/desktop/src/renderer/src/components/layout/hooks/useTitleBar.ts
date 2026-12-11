import type { Project } from '@shared/models'
import { useUi } from '@renderer/stores/ui'

type Ui = ReturnType<typeof useUi.getState>

/** The title bar's state: renaming or confirming on the open project, panels and Settings. */
export function useTitleBar(
  project: Project | undefined
): Pick<
  Ui,
  | 'startProjectAction'
  | 'setPalette'
  | 'chatHidden'
  | 'logsOpen'
  | 'toggleChat'
  | 'toggleLogs'
  | 'openConnectors'
  | 'page'
  | 'openAppSettings'
> & { renaming: boolean; confirming: 'remove' | 'trash' | null } {
  const { projectAction, startProjectAction, setPalette } = useUi()
  const renaming = !!project && projectAction?.kind === 'rename'
  const confirming =
    project && (projectAction?.kind === 'remove' || projectAction?.kind === 'trash')
      ? projectAction.kind
      : null
  const { chatHidden, logsOpen, toggleChat, toggleLogs, openConnectors } = useUi()
  const { page, openAppSettings } = useUi()
  return {
    startProjectAction,
    setPalette,
    renaming,
    confirming,
    chatHidden,
    logsOpen,
    toggleChat,
    toggleLogs,
    openConnectors,
    page,
    openAppSettings
  }
}
