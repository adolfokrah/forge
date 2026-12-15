import type { Project } from '@shared/models'
import { Input } from '@renderer/components/ui/input'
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
    <Input
      autoFocus
      value={name}
      aria-label="Project name"
      className="app-no-drag h-6 w-full min-w-[160px] rounded-[6px] border-line bg-ink px-2 text-[14px] text-paper shadow-none md:text-[14px] dark:bg-ink focus-visible:border-text-faint focus-visible:ring-[3px] focus-visible:ring-brand/20"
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
