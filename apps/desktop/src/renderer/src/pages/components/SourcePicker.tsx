import { useEffect, useRef, useState } from 'react'
import { Icon } from '@renderer/components/ui/Icon'
import type { HomeSource } from '../hooks/useNewProject'

/**
 * The composer's starting point: a folder on this computer or a GitHub repository.
 * It shows the selection in place, and only attaches it — nothing opens until the
 * person sends their prompt.
 */
export function SourcePicker({
  source,
  pickFolder,
  pickGithub,
  clearSource
}: {
  source: HomeSource | null
  pickFolder: () => void
  pickGithub: () => void
  clearSource: () => void
}): React.JSX.Element {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const label = source ? (source.kind === 'folder' ? source.name : source.fullName) : null
  const where = source?.kind === 'folder' ? source.path : source?.fullName

  return (
    <div className="model-picker source-picker" ref={ref}>
      <button
        type="button"
        className="select source-select"
        title={
          where
            ? `Working directory: ${where}`
            : 'Working directory: a folder on this computer or a GitHub repository'
        }
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={source?.kind === 'github' ? 'github' : 'folder'} size={14} />
        <span className="select-label">{label ?? 'Working directory'}</span>
        <Icon name="chevron-down" size={10} />
      </button>
      {source && (
        <button
          type="button"
          className="source-clear"
          title="Remove"
          aria-label="Remove the folder or repository"
          onClick={clearSource}
        >
          <Icon name="close" size={12} />
        </button>
      )}
      {open && (
        <div className="menu up left" role="menu">
          <div className="menu-label">Working directory</div>
          <button
            type="button"
            className="menu-row"
            onClick={() => {
              setOpen(false)
              pickFolder()
            }}
          >
            <Icon name="folder" size={14} />
            <span className="menu-text">
              Use a folder…
              <small>It becomes the project’s working directory. It can be empty.</small>
            </span>
          </button>
          <button
            type="button"
            className="menu-row"
            onClick={() => {
              setOpen(false)
              pickGithub()
            }}
          >
            <Icon name="github" size={14} />
            <span className="menu-text">
              Clone from GitHub
              <small>It becomes the project’s working directory. It can be empty.</small>
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
