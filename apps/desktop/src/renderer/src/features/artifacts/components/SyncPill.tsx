import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { useSyncMenu } from '../hooks/useSyncMenu'
import type { SyncAction } from '../types'

/**
 * The site style or the components, synced either way: from the site onto the board, or
 * from the board into the site. Shows how many board changes aren't on the site yet.
 */
export function SyncPill({
  icon,
  on,
  label,
  changes,
  changesTitle,
  pull,
  push
}: {
  icon: string
  on: boolean
  label: string
  changes: number
  changesTitle: string
  pull: SyncAction
  push: SyncAction | null
}): React.JSX.Element {
  const { open, setOpen, ref, pick } = useSyncMenu()
  return (
    <div className="art-sync" ref={ref}>
      <button
        type="button"
        className={cn('art-style', on && 'on', changes > 0 && 'changed')}
        title={changes ? `Not on the site yet:\n${changesTitle}` : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={icon} size={13} />
        {label}
        {changes > 0 && <span className="art-count">{changes}</span>}
        <Icon name="chevron-down" size={12} />
      </button>
      {open && (
        <div className="menu art-sync-menu" role="menu">
          <button type="button" role="menuitem" className="menu-row" onClick={() => pick(pull)}>
            <Icon name="cloud-download" size={14} />
            <span className="menu-text">
              {pull.label}
              <small>{pull.detail}</small>
            </span>
          </button>
          {push && (
            <button
              type="button"
              role="menuitem"
              className="menu-row"
              disabled={push.disabled}
              onClick={() => pick(push)}
            >
              <Icon name="cloud-upload" size={14} />
              <span className="menu-text">
                {push.label}
                <small>{push.detail}</small>
              </span>
            </button>
          )}
        </div>
      )}
    </div>
  )
}
