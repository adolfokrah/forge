import { createPortal } from 'react-dom'
import { Icon } from '@renderer/components/ui/Icon'
import { COMPUTER, FILE_MANAGER } from '../../../lib/osWords'

/** The project actions menu itself, drawn over the window at `anchor`. */
export function ProjectMenuList({
  menuRef,
  anchor,
  canTrash,
  onRename,
  onReveal,
  onRemove,
  onTrash
}: {
  menuRef: React.RefObject<HTMLDivElement | null>
  anchor: { top: number; left: number }
  canTrash: boolean
  onRename: (e: React.MouseEvent) => void
  onReveal: (e: React.MouseEvent) => void
  onRemove: (e: React.MouseEvent) => void
  onTrash: (e: React.MouseEvent) => void
}): React.JSX.Element {
  return createPortal(
    <div
      ref={menuRef}
      className="menu"
      style={{ position: 'fixed', top: anchor.top, left: anchor.left, width: 230 }}
    >
      <button type="button" className="menu-row" onClick={onRename}>
        <Icon name="edit" size={14} />
        <span className="menu-text">Rename…</span>
      </button>
      <button type="button" className="menu-row" onClick={onReveal}>
        <Icon name="folder-opened" size={14} />
        <span className="menu-text">Show in {FILE_MANAGER}</span>
      </button>
      <div className="menu-sep" />
      <button type="button" className="menu-row" onClick={onRemove}>
        <Icon name="close" size={14} />
        <span className="menu-text">
          Remove from Forge…<small>The folder stays on your {COMPUTER}.</small>
        </span>
      </button>
      {canTrash && (
        <button type="button" className="menu-row" onClick={onTrash}>
          <Icon name="trash" size={14} />
          <span className="menu-text">
            Move to Trash…<small>You can get it back from the Trash.</small>
          </span>
        </button>
      )}
    </div>,
    document.body
  )
}
