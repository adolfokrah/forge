import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { usePanelToggles } from '../hooks/usePanelToggles'
import { GitHubBar } from '@renderer/features/github/GitHubBar'
import { PublishButton } from '@renderer/features/hosting/PublishButton'
import { TABS, type Tab } from '../lib/project-tabs'
import { EditorTab } from './EditorTab'

/** The project's editor tabs with their badges, Publish and GitHub beside the Preview, and the logs toggle. */
export function ProjectTabBar({
  projectId,
  tab,
  show,
  newFrames,
  newCount,
  hasNeon,
  isLive,
  connectorsOpen,
  connectorCount,
  closeConnectors
}: {
  projectId: string
  tab: Tab
  show: (t: Tab) => void
  newFrames: number
  newCount: number
  hasNeon: boolean
  isLive: boolean
  connectorsOpen: boolean
  connectorCount: number
  closeConnectors: () => void
}): React.JSX.Element {
  const { logsOpen, toggleLogs, chatHidden, showChat } = usePanelToggles()
  return (
    <div className="tabs has-actions app-drag">
      {chatHidden && (
        <IconButton title="Show chat" onClick={showChat}>
          <Icon name="layout-sidebar-left-off" />
        </IconButton>
      )}
      {/* The tabs scroll sideways when the window is narrow; the actions stay in view. */}
      <div className="tab-strip" role="tablist">
        {TABS.map((t) => (
          <EditorTab
            key={t.id}
            icon={t.icon}
            label={t.label}
            selected={tab === t.id}
            onSelect={() => show(t.id)}
          >
            {t.id === 'artifacts' && newFrames > 0 && (
              <span className="badge" title={`${newFrames} new frames since you last looked`}>
                {newFrames}
              </span>
            )}
            {t.id === 'history' && newCount > 0 && (
              <span className="badge" title={`${newCount} new since you last looked`}>
                {newCount}
              </span>
            )}
          </EditorTab>
        ))}
        {hasNeon && (
          <EditorTab
            icon="database"
            label="Neon"
            selected={tab === 'neon'}
            onSelect={() => show('neon')}
          />
        )}
        {isLive && (
          <EditorTab
            icon="graph-line"
            label="Analytics"
            selected={tab === 'analytics'}
            onSelect={() => show('analytics')}
          />
        )}
        {connectorsOpen && (
          <EditorTab
            icon="plug"
            label="Connectors"
            selected={tab === 'connectors'}
            onSelect={() => show('connectors')}
          >
            {connectorCount > 0 && <span className="badge">{connectorCount}</span>}
            <button
              type="button"
              className="tab-close"
              title="Close"
              onClick={(e) => {
                e.stopPropagation()
                closeConnectors()
              }}
            >
              <Icon name="close" size={12} />
            </button>
          </EditorTab>
        )}
      </div>
      {/* Publishing and GitHub are about the live site: only next to its Preview.
          Kept mounted (hidden) so a publish in progress carries on. */}
      <div className="tabs-actions" style={tab === 'preview' ? undefined : { display: 'none' }}>
        <PublishButton projectId={projectId} />
        <GitHubBar projectId={projectId} />
      </div>
      <IconButton
        title={logsOpen ? 'Hide logs' : 'Show logs'}
        className={logsOpen ? 'on' : ''}
        onClick={toggleLogs}
      >
        <Icon name={logsOpen ? 'layout-panel' : 'layout-panel-off'} />
      </IconButton>
    </div>
  )
}
