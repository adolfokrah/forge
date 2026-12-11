import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import type { PageItem } from '../types'

/** One page in the page list: click to show, drag to reorder, rename or set its address in place. */
export function PageRow({
  p,
  pages,
  current,
  own,
  renaming,
  routing,
  setRouting,
  dragId,
  setDragId,
  onShow,
  onRename,
  onStartRename,
  onRoute,
  onOrder,
  onPickIcon,
  onMenu
}: {
  p: PageItem
  pages: PageItem[]
  current: string
  /** One of Forge's own pages (Site style, Components): fixed name and icon, can't be dragged. */
  own: boolean
  renaming: string | null
  routing: string | null
  setRouting: (id: string | null) => void
  dragId: string | null
  setDragId: (id: string | null) => void
  onShow: (id: string) => void
  onRename: (id: string, name: string) => void
  onStartRename: (id: string) => void
  onRoute: (id: string, route: string) => void
  onOrder: (ids: string[]) => void
  onPickIcon: (picking: { id: string; x: number; y: number }) => void
  onMenu: (menu: { id: string; x: number; y: number }) => void
}): React.JSX.Element {
  return (
    <div
      data-page-id={p.id}
      className={cn(
        'art-page',
        p.id === current && 'on',
        p.id === 'site-style' && 'style',
        p.id === 'components' && 'components',
        dragId === p.id && 'dragging'
      )}
      draggable={renaming !== p.id && !own}
      onDragStart={(e) => {
        setDragId(p.id)
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('application/x-forge-page', p.id)
      }}
      onDragEnd={() => setDragId(null)}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('application/x-forge-page')) e.preventDefault()
      }}
      onDrop={(e) => {
        const from = e.dataTransfer.getData('application/x-forge-page')
        if (!from || from === p.id) return
        const ids = pages.map((x) => x.id).filter((id) => id !== from)
        ids.splice(ids.indexOf(p.id), 0, from)
        onOrder(ids)
      }}
      onClick={() => onShow(p.id)}
      onDoubleClick={() => !own && onStartRename(p.id)}
      onContextMenu={(e) => {
        e.preventDefault()
        onMenu({ id: p.id, x: e.clientX, y: e.clientY })
      }}
    >
      <button
        type="button"
        className="art-page-icon"
        title={own ? undefined : 'Change icon'}
        disabled={own}
        onClick={(e) => {
          e.stopPropagation()
          const r = e.currentTarget.getBoundingClientRect()
          onPickIcon({ id: p.id, x: r.left, y: r.bottom + 4 })
        }}
      >
        <Icon
          name={
            p.id === 'site-style'
              ? 'symbol-color'
              : p.id === 'components'
                ? 'symbol-class'
                : (p.icon ?? 'file')
          }
          size={13}
        />
      </button>
      {renaming === p.id ? (
        <input
          className="input"
          autoFocus
          defaultValue={p.name}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter') onRename(p.id, (e.target as HTMLInputElement).value)
            if (e.key === 'Escape') onRename(p.id, '')
          }}
          onBlur={(e) => onRename(p.id, e.target.value)}
        />
      ) : routing === p.id ? (
        <input
          className="input"
          autoFocus
          placeholder="/pricing"
          defaultValue={p.route ?? ''}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter') {
              onRoute(p.id, (e.target as HTMLInputElement).value)
              setRouting(null)
            }
            if (e.key === 'Escape') setRouting(null)
          }}
          onBlur={(e) => {
            onRoute(p.id, e.target.value)
            setRouting(null)
          }}
        />
      ) : (
        <span className="art-page-name">
          {p.name}
          {p.route && <small>{p.route}</small>}
        </span>
      )}
      <span className="art-page-count">{p.count}</span>
    </div>
  )
}
