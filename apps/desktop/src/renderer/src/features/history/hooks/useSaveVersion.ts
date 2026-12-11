import type { UseMutationResult } from '@tanstack/react-query'
import { useAppSettings } from '@renderer/queries/settings'
import { useSaveVersionMutation } from '@renderer/queries/history'

/** Whether versions save automatically, and saving one by hand when they don't. */
export function useSaveVersion(projectId: string): {
  saveVersions: boolean
  saveNow: UseMutationResult<boolean, Error, void>
} {
  // With "Save versions automatically" off (Settings), the person saves here.
  const { saveVersions } = useAppSettings()
  const saveNow = useSaveVersionMutation(projectId)
  return { saveVersions, saveNow }
}
