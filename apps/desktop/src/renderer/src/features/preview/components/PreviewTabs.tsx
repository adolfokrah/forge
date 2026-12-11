import type { PreviewTab } from '@shared/ipc-types'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { previewTab } from '@renderer/queries/preview'

/** A tab's label: its page title, else its address's host. */
function label(t: PreviewTab): string {
  if (t.site) return t.title && !t.title.startsWith('http') ? t.title : 'Your site'
  if (t.title && !t.title.startsWith('http')) return t.title
  try {
    return new URL(t.url).host || 'New tab'
  } catch {
    return 'New tab'
  }
}

/** The preview's browser tabs, shown once a page opens a second one. */
export function PreviewTabs({
  tabs,
  active
}: {
  tabs: PreviewTab[]
  active: number
}): React.JSX.Element | null {
  if (tabs.length < 2) return null
  return (
    <div className="preview-tabs" role="tablist" aria-label="Preview tabs">
      <IconButton title="Back" onClick={() => previewTab('back', active)}>
        <Icon name="arrow-left" />
      </IconButton>
      <IconButton title="Forward" onClick={() => previewTab('forward', active)}>
        <Icon name="arrow-right" />
      </IconButton>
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
    </div>
  )
}
