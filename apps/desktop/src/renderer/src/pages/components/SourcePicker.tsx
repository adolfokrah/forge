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

  return (
    <div className="model-picker" ref={ref}>
      <button
        type="button"
        className="select source-select"
        title="Start from a folder or a GitHub repository"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name={source?.kind === 'github' ? 'github' : 'folder'} size={14} />
        {label && <span className="select-label">{label}</span>}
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
              From this Mac…<small>A folder on this computer, even an empty one.</small>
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
              From GitHub<small>A repository, even an empty one.</small>
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
