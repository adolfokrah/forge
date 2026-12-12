import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

const TABS = [
  { id: 'preview', label: 'Preview', icon: 'browser' },
  { id: 'artifacts', label: 'Artifacts', icon: 'layout' },
  { id: 'code', label: 'Code', icon: 'code' },
  { id: 'history', label: 'History', icon: 'history' }
]

/** A project: the chat on the left, the editor's tabs and the open tab on the right. */
export function ProjectLayout({
  chat,
  tab,
  connectorsTab,
  children
}: {
  chat: React.ReactNode
  tab: 'preview' | 'artifacts' | 'connectors'
  /** The Connectors tab is open (it's closable, so it only shows when opened). */
  connectorsTab?: boolean
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="workspace">
      <div style={{ width: 380, display: 'flex', flex: 'none' }}>{chat}</div>
      <div className="sash" />
      <main className="editor-group">
        <div className="tabs has-actions">
          <div className="tab-strip" role="tablist">
            {TABS.map((t) => (
              <div
                key={t.id}
                className={cn('tab', tab === t.id && 'active')}
                data-tour={`tab-${t.id}`}
              >
                <Icon name={t.icon} />
                {t.label}
              </div>
            ))}
            {connectorsTab && (
              <div className={cn('tab', tab === 'connectors' && 'active')}>
                <Icon name="plug" />
                Connectors
                <Icon name="close" size={12} />
              </div>
            )}
          </div>
          <div className="tabs-actions">
            <span className="btn" style={{ height: 24 }}>
              <Icon name="rocket" size={14} /> Publish
            </span>
            <span className="btn secondary" style={{ height: 24 }}>
              <Icon name="github" size={14} /> Connect GitHub
            </span>
          </div>
        </div>
        <div className="tab-view active">{children}</div>
        <div className="panel collapsed">
          <div className="panel-tabs">
            <span className="ptab active">Logs</span>
            <span className="spacer" />
            <span className="icon-btn">
              <Icon name="chevron-up" />
            </span>
          </div>
        </div>
      </main>
    </div>
  )
}
