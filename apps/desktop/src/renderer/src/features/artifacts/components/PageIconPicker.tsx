import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { PAGE_ICONS } from '../lib/constants'

/** The icons a page can have, by the page or its menu. */
export function PageIconPicker({
  picking,
  current,
  onIcon,
  onClose
}: {
  picking: { id: string; x: number; y: number }
  /** The page's icon now. */
  current: string | undefined
  onIcon: (id: string, icon: string) => void
  onClose: () => void
}): React.JSX.Element {
  return (
    <div
      className="menu art-page-menu art-icon-pick"
      style={{ left: picking.x, top: picking.y }}
      onClick={(e) => e.stopPropagation()}
      onMouseLeave={onClose}
    >
      {PAGE_ICONS.map((name) => (
        <button
          key={name}
          type="button"
          title={name.replace(/-/g, ' ')}
          className={cn(current === name && 'on')}
          onClick={() => {
            onIcon(picking.id, name === 'file' ? '' : name)
            onClose()
          }}
        >
          <Icon name={name} size={15} />
        </button>
      ))}
    </div>
  )
}
