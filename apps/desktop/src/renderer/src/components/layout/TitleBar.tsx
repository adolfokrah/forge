import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import type { Project } from '@shared/models'
import { AccountMenu } from './AccountMenu'
import { useTitleBar } from './hooks/useTitleBar'
import { ConfirmDialog } from '@renderer/features/projects/components/ConfirmDialog'
import { RenameInput } from '@renderer/features/projects/components/RenameInput'

/** The window's title bar: back, the command center (or rename field) and the window-wide buttons. */
export function TitleBar({
  crumb,
  title,
  onBack,
  project,
  inProject = false
}: {
  crumb: string
  title: string
  onBack?: () => void
  /** The open project: its name can be renamed and it has an actions menu. */
  project?: Project
  inProject?: boolean
}): React.JSX.Element {
  const {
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
  } = useTitleBar(project)
  return (
    <header className="titlebar">
      <div className="title-brand">
        {onBack && (
          <IconButton title="All projects" onClick={onBack}>
            <Icon name="arrow-left" />
          </IconButton>
        )}
        <span className="muted" style={{ fontSize: 12 }}>
          {crumb}
        </span>
      </div>
      {renaming && project ? (
        <div className="command-center">
          <RenameInput project={project} onDone={() => startProjectAction(null)} />
        </div>
      ) : (
        <button
          type="button"
          className="command-center"
          title="Search commands (⌘K)"
          onClick={() => setPalette(true)}
        >
          <Icon name="search" size={14} />
          <span>{title}</span>
        </button>
      )}
      {confirming && project && (
        <ConfirmDialog
          project={project}
          kind={confirming}
          onClose={() => startProjectAction(null)}
        />
      )}
      <div className="titlebar-right">
        {inProject && (
          <>
            <IconButton
              title={chatHidden ? 'Show chat' : 'Hide chat'}
              className={chatHidden ? '' : 'on'}
              onClick={toggleChat}
            >
              <Icon name={chatHidden ? 'layout-sidebar-left-off' : 'layout-sidebar-left'} />
            </IconButton>
            <IconButton
              title={logsOpen ? 'Hide logs' : 'Show logs'}
              className={logsOpen ? 'on' : ''}
              onClick={toggleLogs}
            >
              <Icon name={logsOpen ? 'layout-panel' : 'layout-panel-off'} />
            </IconButton>
            <IconButton
              title="Connectors: Neon, payments and your shop"
              onClick={() => openConnectors()}
            >
              <Icon name="plug" />
            </IconButton>
          </>
        )}
        {page !== 'settings' && page !== 'onboarding' && (
          <IconButton
            title={inProject ? 'Settings: this project and Forge (⌘,)' : 'Settings (⌘,)'}
            onClick={() => openAppSettings()}
          >
            <Icon name="settings-gear" />
          </IconButton>
        )}
        <AccountMenu />
      </div>
    </header>
  )
}
