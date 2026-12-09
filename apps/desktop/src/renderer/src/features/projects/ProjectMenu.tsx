import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Project } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { useProjects } from '@renderer/stores/projects'
import { COMPUTER, FILE_MANAGER, TRASH } from '../../lib/osWords'

type Confirm = null | 'remove' | 'trash'

/**
 * Rename, show in Finder, remove from Forge or move to the Trash. Used on Home's
 * recent projects and on the project name in the title bar.
 */
export function ProjectMenu({
  project,
  onRename,
  className
}: {
  project: Project
  /** Starts inline renaming where the name is shown. */
  onRename: () => void
  className?: string
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState<{ top: number; left: number } | null>(null)
  const [canTrash, setCanTrash] = useState(false)
  const [confirm, setConfirm] = useState<Confirm>(null)
  const ref = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    void window.forge.projects.canTrash(project.id).then((r) => setCanTrash(r.success && r.data))
    const close = (e: MouseEvent): void => {
      const t = e.target as Node
      if (!ref.current?.contains(t) && !menuRef.current?.contains(t)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open, project.id])

  const toggle = (e: React.MouseEvent): void => {
    e.stopPropagation()
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    setAnchor({ top: r.bottom + 4, left: Math.min(r.left, window.innerWidth - 240) })
    setOpen((o) => !o)
  }
  const pick = (fn: () => void) => (e: React.MouseEvent) => {
    e.stopPropagation()
    setOpen(false)
    fn()
  }

  return (
    <div className={className} ref={ref} onClick={(e) => e.stopPropagation()}>
      <IconButton title="Project actions" aria-expanded={open} onClick={toggle}>
        <Icon name="ellipsis" />
      </IconButton>
      {open &&
        anchor &&
        createPortal(
          <div
            ref={menuRef}
            className="menu"
            style={{ position: 'fixed', top: anchor.top, left: anchor.left, width: 230 }}
          >
            <button type="button" className="menu-row" onClick={pick(onRename)}>
              <Icon name="edit" size={14} />
              <span className="menu-text">Rename…</span>
            </button>
            <button
              type="button"
              className="menu-row"
              onClick={pick(() => void window.forge.projects.reveal(project.id))}
            >
              <Icon name="folder-opened" size={14} />
              <span className="menu-text">Show in {FILE_MANAGER}</span>
            </button>
            <div className="menu-sep" />
            <button type="button" className="menu-row" onClick={pick(() => setConfirm('remove'))}>
              <Icon name="close" size={14} />
              <span className="menu-text">
                Remove from Forge…<small>The folder stays on your {COMPUTER}.</small>
              </span>
            </button>
            {canTrash && (
              <button type="button" className="menu-row" onClick={pick(() => setConfirm('trash'))}>
                <Icon name="trash" size={14} />
                <span className="menu-text">
                  Move to Trash…<small>You can get it back from the Trash.</small>
                </span>
              </button>
            )}
          </div>,
          document.body
        )}
      {confirm && (
        <ConfirmDialog project={project} kind={confirm} onClose={() => setConfirm(null)} />
      )}
    </div>
  )
}

export function ConfirmDialog({
  project,
  kind,
  onClose
}: {
  project: Project
  kind: 'remove' | 'trash'
  onClose: () => void
}): React.JSX.Element {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const run = async (): Promise<void> => {
    setBusy(true)
    const res =
      kind === 'trash'
        ? await window.forge.projects.trash(project.id)
        : await window.forge.projects.remove(project.id)
    setBusy(false)
    if (!res.success) return setError(res.error.message)
    onClose()
  }
  return createPortal(
    <div className="modal-overlay open" onClick={(e) => e.stopPropagation()}>
      <div className="modal" role="dialog" aria-labelledby="pm-t" style={{ width: 440 }}>
        <div className="modal-head">
          <Icon name={kind === 'trash' ? 'trash' : 'close'} size={20} />
          <h2 className="h2" id="pm-t">
            {kind === 'trash'
              ? `Move “${project.name}” to the Trash?`
              : `Remove “${project.name}”?`}
          </h2>
        </div>
        <div className="modal-body">
          <p style={{ margin: 0 }}>
            {kind === 'trash'
              ? `Its folder, files and saved versions go to the ${TRASH}, and its chats are deleted from Forge. Until you empty the ${TRASH}, you can put the folder back and open it again from Home.`
              : `It disappears from Forge and its chats are deleted. The folder and its files stay on your ${COMPUTER}, so you can open it again later with “Open from this ${COMPUTER}…”.`}
          </p>
          <p className="muted" style={{ margin: 0, fontSize: 12 }}>
            A copy saved on GitHub is not touched.
          </p>
          {error && <div className="msg-error">{error}</div>}
        </div>
        <div className="modal-foot">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button className="danger" disabled={busy} onClick={() => void run()}>
            {kind === 'trash' ? 'Move to Trash' : 'Remove'}
          </Button>
        </div>
      </div>
    </div>,
    document.body
  )
}

/** Inline name editor: Enter saves, Escape cancels. */
export function RenameInput({
  project,
  onDone
}: {
  project: Project
  onDone: () => void
}): React.JSX.Element {
  const [name, setName] = useState(project.name)
  const cancelled = useRef(false)
  const load = useProjects((s) => s.load)
  const save = async (): Promise<void> => {
    if (!cancelled.current && name.trim() && name.trim() !== project.name) {
      const res = await window.forge.projects.rename(project.id, name)
      if (res.success) await load()
    }
    onDone()
  }
  return (
    <input
      className="input rename-input"
      autoFocus
      value={name}
      aria-label="Project name"
      onFocus={(e) => e.currentTarget.select()}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => setName(e.target.value)}
      onBlur={() => void save()}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') {
          cancelled.current = true
          e.currentTarget.blur()
        }
      }}
    />
  )
}
