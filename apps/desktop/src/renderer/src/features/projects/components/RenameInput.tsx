import type { Project } from '@shared/models'
import { useRenameInput } from '../hooks/useRenameInput'

/** Inline name editor: Enter saves, Escape cancels. */
export function RenameInput({
  project,
  onDone
}: {
  project: Project
  onDone: () => void
}): React.JSX.Element {
  const { name, setName, save, cancel } = useRenameInput(project, onDone)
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
          cancel()
          e.currentTarget.blur()
        }
      }}
    />
  )
}
