import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { useUi } from '@renderer/stores/ui'
import type { Project } from '@shared/models'
import { AccountMenu } from './AccountMenu'
import { ConfirmDialog, RenameInput } from '@renderer/features/projects/ProjectMenu'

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
  const { projectAction, startProjectAction, setPalette } = useUi()
  const renaming = !!project && projectAction?.kind === 'rename'
  const confirming =
    project && (projectAction?.kind === 'remove' || projectAction?.kind === 'trash')
      ? projectAction.kind
      : null
  const { chatHidden, logsOpen, toggleChat, toggleLogs, openSettings, openConnectors } = useUi()
  const { page, openAppSettings } = useUi()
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
              title="Connectors: Neon, sign-in and your shop"
              onClick={() => openConnectors()}
            >
              <Icon name="plug" />
            </IconButton>
            {/* This project's own settings; the gear next to it is Forge's settings. */}
            <IconButton title="Project settings: secrets, skills and notes" onClick={openSettings}>
              <Icon name="settings" />
            </IconButton>
          </>
        )}
        {page !== 'settings' && page !== 'onboarding' && (
          <IconButton title="Settings (⌘,)" onClick={openAppSettings}>
            <Icon name="settings-gear" />
          </IconButton>
        )}
        <AccountMenu />
      </div>
    </header>
  )
}
