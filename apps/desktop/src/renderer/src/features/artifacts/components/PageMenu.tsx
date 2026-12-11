import { Icon } from '@renderer/components/ui/Icon'

/** A page's right-click menu: rename, icon, site address, delete. */
export function PageMenu({
  menu,
  own,
  canDelete,
  onStartRename,
  onPickIcon,
  onRouting,
  onRemove,
  onClose
}: {
  menu: { id: string; x: number; y: number }
  /** One of Forge's own pages: only Delete. */
  own: boolean
  canDelete: boolean
  onStartRename: (id: string) => void
  onPickIcon: (picking: { id: string; x: number; y: number }) => void
  onRouting: (id: string) => void
  onRemove: (id: string) => void
  onClose: () => void
}): React.JSX.Element {
  return (
    <div
      className="menu art-page-menu"
      style={{ left: menu.x, top: menu.y }}
      onClick={(e) => e.stopPropagation()}
    >
      {!own && (
        <>
          <button
            type="button"
            className="menu-row"
            onClick={() => (onStartRename(menu.id), onClose())}
          >
            <Icon name="edit" size={13} />
            <span className="menu-text">Rename</span>
          </button>
          <button
            type="button"
            className="menu-row"
            onClick={() => {
              onPickIcon({ id: menu.id, x: menu.x, y: menu.y })
              onClose()
            }}
          >
            <Icon name="symbol-misc" size={13} />
            <span className="menu-text">Icon…</span>
          </button>
          <button
            type="button"
            className="menu-row"
            onClick={() => (onRouting(menu.id), onClose())}
          >
            <Icon name="link" size={13} />
            <span className="menu-text">
              Site address<small>The page on your site it stands for, like /pricing</small>
            </span>
          </button>
        </>
      )}
      {canDelete && (
        <button
          type="button"
          className="menu-row danger"
          onClick={() => {
            // A page with frames asks in a dialog first (askRemovePage).
            onClose()
            onRemove(menu.id)
          }}
        >
          <Icon name="trash" size={13} />
          <span className="menu-text">Delete page</span>
        </button>
      )}
    </div>
  )
}
