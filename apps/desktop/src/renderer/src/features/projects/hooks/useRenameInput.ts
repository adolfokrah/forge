import { useRef, useState } from 'react'
import type { Project } from '@shared/models'
import { useRenameProject } from '@renderer/queries/projects'

/** The inline name editor's text, and saving it (unless cancelled) when it loses focus. */
export function useRenameInput(
  project: Project,
  onDone: () => void
): {
  name: string
  setName: (name: string) => void
  save: () => Promise<void>
  cancel: () => void
} {
  const [name, setName] = useState(project.name)
  const cancelled = useRef(false)
  const rename = useRenameProject()
  const save = async (): Promise<void> => {
    if (!cancelled.current && name.trim() && name.trim() !== project.name)
      await rename.mutateAsync({ id: project.id, name }).catch(() => undefined)
    onDone()
  }
  const cancel = (): void => {
    cancelled.current = true
  }
  return { name, setName, save, cancel }
}
