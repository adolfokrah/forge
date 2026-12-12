import { useAskForgeToFix } from '@renderer/hooks/useAskForgeToFix'
import { useProjects } from '@renderer/stores/projects'

/** A preview that failed: hand it to the AI with what the preview printed. */
export function usePreviewFix(
  projectId: string,
  message: string
): { fix: () => void; canAsk: boolean } {
  const { askToFix, canAsk } = useAskForgeToFix(projectId)
  const fix = (): void =>
    askToFix(
      `The preview isn't working: ${message}`,
      (useProjects.getState().logs[projectId] ?? []).join('\n')
    )
  return { fix, canAsk }
}
