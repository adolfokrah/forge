import type { SiteLogLine } from '@shared/models'
import { useAskForgeToFix } from '@renderer/hooks/useAskForgeToFix'
import { errorLines, lastError } from '../lib/log-line'

/** "Fix with Forge" under the live log: shown once it has an error, it hands them to the AI. */
export function useLogFix(
  projectId: string,
  lines: SiteLogLine[]
): { canFix: boolean; fix: () => void } {
  const { askToFix, canAsk } = useAskForgeToFix(projectId)
  const error = lastError(lines)
  return {
    canFix: canAsk && !!error,
    fix: () => error && askToFix(`The live site logged an error: ${error}`, errorLines(lines))
  }
}
