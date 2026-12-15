import { useAskForgeToFix } from '@renderer/hooks/useAskForgeToFix'
import { useProjects } from '@renderer/stores/projects'
import { logTail } from '../lib/log-tail'

const NO_LINES: string[] = []

/** A preview that failed: what it printed last, and handing it to the AI with that output. */
export function usePreviewFix(
  projectId: string,
  message: string
): { fix: () => void; canAsk: boolean; tail: string[] } {
  const { askToFix, canAsk } = useAskForgeToFix(projectId)
  const lines = useProjects((s) => s.logs[projectId] ?? NO_LINES)
  const fix = (): void =>
    askToFix(
      `The preview isn't working: ${message}`,
      (useProjects.getState().logs[projectId] ?? []).join('\n')
    )
  return { fix, canAsk, tail: logTail(lines) }
}
