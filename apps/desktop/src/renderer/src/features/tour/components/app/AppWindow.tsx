import logo from '@renderer/assets/logo.png'
import { Icon } from '@renderer/components/ui/Icon'
import { AppTitleBar } from './AppTitleBar'

/** A pretend Forge window built from the app's own styles: title bar, a screen, status bar. */
export function AppWindow({
  project,
  children
}: {
  /** The open project's name, or null on Home. */
  project: string | null
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="window">
      <AppTitleBar project={project} />
      <section className="screen active">{children}</section>
      <footer className="statusbar">
        <div className="group">
          <span className="sb-item sb-remote">
            <img width={14} height={14} alt="" src={logo} />
            Forge
          </span>
          {project && (
            <>
              <span className="sb-item">
                <Icon name="github" size={14} /> Not on GitHub
              </span>
              <span className="sb-item">
                <Icon name="globe" size={14} /> Not live
              </span>
            </>
          )}
        </div>
        <div className="group">
          <span className="sb-item sb-btn">
            <Icon name="color-mode" />
          </span>
        </div>
      </footer>
    </div>
  )
}
