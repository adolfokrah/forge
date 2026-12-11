import logo from '@renderer/assets/logo.png'
import { Icon } from '@renderer/components/ui/Icon'
import { OS_NAME } from '../../lib/osWords'
import { useStatusBar } from './hooks/useStatusBar'
import { StatusProjectItems } from './StatusProjectItems'
import { StatusUpdateItem } from './StatusUpdateItem'

/** The bar along the bottom of the window: the open project, Forge's update and the theme switch. */
export function StatusBar(): React.JSX.Element {
  const { theme, setTheme, resolved, projectId } = useStatusBar()
  return (
    <footer className="statusbar">
      <div className="group">
        <span className="sb-item sb-remote">
          <img src={logo} width={14} height={14} alt="" />
          Forge
        </span>
        {projectId && <StatusProjectItems projectId={projectId} />}
      </div>
      <div className="group">
        <StatusUpdateItem />
        {/* Like the prototype: one click flips Dark Modern / Light Modern. */}
        <button
          type="button"
          className="sb-item sb-btn"
          title={`Theme: ${theme === 'system' ? `match ${OS_NAME}` : resolved === 'dark' ? 'Dark Modern' : 'Light Modern'} (click to switch)`}
          onClick={() => setTheme(resolved === 'dark' ? 'light' : 'dark')}
        >
          <Icon name="color-mode" />
        </button>
      </div>
    </footer>
  )
}
