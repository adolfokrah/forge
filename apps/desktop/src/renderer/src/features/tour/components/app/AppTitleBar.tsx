import { Icon } from '@renderer/components/ui/Icon'

/** The window's title bar, as on Home or inside a project. */
export function AppTitleBar({ project }: { project: string | null }): React.JSX.Element {
  return (
    <header className="titlebar">
      <div className="title-brand">
        {project && (
          <span className="icon-btn">
            <Icon name="arrow-left" />
          </span>
        )}
        <span className="muted" style={{ fontSize: 12 }}>
          {project ? 'Projects' : 'Home'}
        </span>
      </div>
      <span className="command-center">
        <Icon name="search" size={14} />
        <span>{project ?? 'Forge'}</span>
      </span>
      <div className="titlebar-right">
        {project && (
          <>
            <span className="icon-btn on">
              <Icon name="layout-sidebar-left" />
            </span>
            <span className="icon-btn">
              <Icon name="layout-panel-off" />
            </span>
            <span className="icon-btn">
              <Icon name="plug" />
            </span>
          </>
        )}
        <span className="icon-btn">
          <Icon name="settings-gear" />
        </span>
        <span className="icon-btn">
          <Icon name="account" />
        </span>
      </div>
    </header>
  )
}
