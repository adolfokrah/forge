import { useRemoveProject } from '@renderer/queries/projects'

/** Removing a project (or moving it to the Trash) from the confirm dialog: run, busy, error. */
export function useConfirmRemove(
  projectId: string,
  kind: 'remove' | 'trash',
  onClose: () => void
): { busy: boolean; error: string | null; run: () => void } {
  // The list refreshes when main says projects changed (stores/projects.ts).
  const remove = useRemoveProject(projectId, kind, onClose)
  const busy = remove.isPending
  const error = remove.error?.message ?? null
  const run = (): void => remove.mutate()
  return { busy, error, run }
}
