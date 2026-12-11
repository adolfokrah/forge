import type { PreviewTab } from '@shared/ipc-types'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { previewTab } from '@renderer/queries/preview'

/** A tab's label: its page title, else its address's host. */
function label(t: PreviewTab): string {
  const titled = t.title && !/^(https?:|about:)/.test(t.title)
  if (t.site) return titled ? t.title : 'Your site'
  if (titled) return t.title
  try {
    return new URL(t.url).host || 'New tab'
  } catch {
    return 'New tab'
  }
}

/** The preview's browser tabs, like a browser's: tab 1 is the site; + opens a new one. */
export function PreviewTabs({
  tabs,
  active
}: {
  tabs: PreviewTab[]
  active: number
}): React.JSX.Element | null {
  if (!tabs.length) return null
  return (
    <div className="preview-tabs" role="tablist" aria-label="Preview tabs">
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tab"
          aria-selected={t.id === active}
          title={t.url}
          className={cn('preview-tab', t.id === active && 'on')}
          onClick={() => previewTab('switch', t.id)}
        >
          <Icon
            name={t.loading ? 'loading' : t.site ? 'home' : 'globe'}
            spin={t.loading}
            size={12}
          />
          <span className="name">{label(t)}</span>
          {!t.site && (
            <button
              type="button"
              className="close"
              title="Close tab"
              onClick={(e) => {
                e.stopPropagation()
                previewTab('close', t.id)
              }}
            >
              <Icon name="close" size={12} />
            </button>
          )}
        </div>
      ))}
      <button
        type="button"
        className="preview-tab-new"
        title="New tab"
        onClick={() => previewTab('new', 0)}
      >
        <Icon name="add" size={14} />
      </button>
    </div>
  )
}
