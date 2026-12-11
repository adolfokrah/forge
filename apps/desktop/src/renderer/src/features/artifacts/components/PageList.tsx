import { Icon } from '@renderer/components/ui/Icon'
import { SYSTEM_PAGES } from '../lib/constants'
import type { PageItem } from '../types'
import { usePageList } from '../hooks/usePageList'
import { PageIconPicker } from './PageIconPicker'
import { PageMenu } from './PageMenu'
import { PageRow } from './PageRow'

/* ---------- pages ---------- */

/** The board's pages, like a design tool's: click to show, drag to reorder, right-click for more. */
export function PageList({
  pages,
  current,
  renaming,
  onShow,
  onAdd,
  onRename,
  onStartRename,
  onRoute,
  onRemove,
  onOrder,
  onClose,
  onResize,
  onIcon
}: {
  pages: PageItem[]
  current: string
  renaming: string | null
  onShow: (id: string) => void
  onAdd: () => void
  onRename: (id: string, name: string) => void
  onStartRename: (id: string) => void
  onRoute: (id: string, route: string) => void
  onRemove: (id: string) => void
  onOrder: (ids: string[]) => void
  onClose: () => void
  onResize: (e: React.MouseEvent) => void
  onIcon: (id: string, icon: string) => void
}): React.JSX.Element {
  const { picking, setPicking, menu, setMenu, routing, setRouting, dragId, setDragId } =
    usePageList()
  const others = pages.filter((p) => !SYSTEM_PAGES.includes(p.id)).length
  /** Forge's own pages (Site style, Components): fixed name and icon, can't be dragged. */
  const own = (id: string): boolean => SYSTEM_PAGES.includes(id)
  return (
    <nav
      className="art-pages"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={() => setMenu(null)}
    >
      <div className="art-pages-head">
        <span>Pages</span>
        <button type="button" className="icon-btn" title="New page" onClick={onAdd}>
          <Icon name="add" size={14} />
        </button>
        <button type="button" className="icon-btn" title="Hide pages" onClick={onClose}>
          <Icon name="layout-sidebar-left-off" size={14} />
        </button>
      </div>
      {pages.map((p) => (
        <PageRow
          key={p.id}
          p={p}
          pages={pages}
          current={current}
          own={own(p.id)}
          renaming={renaming}
          routing={routing}
          setRouting={setRouting}
          dragId={dragId}
          setDragId={setDragId}
          onShow={onShow}
          onRename={onRename}
          onStartRename={onStartRename}
          onRoute={onRoute}
          onOrder={onOrder}
          onPickIcon={setPicking}
          onMenu={setMenu}
        />
      ))}
      {picking && (
        <PageIconPicker
          picking={picking}
          current={pages.find((x) => x.id === picking.id)?.icon}
          onIcon={onIcon}
          onClose={() => setPicking(null)}
        />
      )}
      <div className="art-pages-hint">Drag frames onto a page to move them there.</div>
      <span className="art-pages-edge" title="Drag to resize" onMouseDown={onResize} />
      {menu && (
        <PageMenu
          menu={menu}
          own={own(menu.id)}
          canDelete={own(menu.id) || others > 1}
          onStartRename={onStartRename}
          onPickIcon={setPicking}
          onRouting={setRouting}
          onRemove={onRemove}
          onClose={() => setMenu(null)}
        />
      )}
    </nav>
  )
}
