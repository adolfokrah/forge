import type { VersionFile } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useFileDiff } from '../hooks/useFileDiff'
import { fileStatusLabel } from '../lib/versions'
import { DiffView } from './DiffView'

/** A file a version changed: a header that opens to show its diff. */
export function FileChange({
  projectId,
  hash,
  file
}: {
  projectId: string
  hash: string
  file: VersionFile
}): React.JSX.Element {
  const { open, toggle, diff } = useFileDiff(projectId, hash, file.path)
  return (
    <div className="ver-file">
      <button
        type="button"
        className="diff-head"
        onClick={() => void toggle()}
        aria-expanded={open}
      >
        <Icon name={open ? 'chevron-down' : 'chevron-right'} size={14} />
        <span className="ver-file-label">
          {fileStatusLabel(file.status)} {file.label}
        </span>
        <span className="muted mono" style={{ fontSize: 11 }}>
          {file.path}
        </span>
        <span className="spacer" />
        {file.added > 0 && <span className="add mono">+{file.added}</span>}
        {file.removed > 0 && <span className="del mono">−{file.removed}</span>}
      </button>
      {open && diff !== null && <DiffView text={diff} />}
    </div>
  )
}
