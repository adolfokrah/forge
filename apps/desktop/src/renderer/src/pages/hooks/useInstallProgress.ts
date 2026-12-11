import type { Installable, SetupProgress } from '@shared/models'
import { useSetup } from '@renderer/stores/setup'

/** Install and sign-in progress pushed by main, and starting an install. */
export function useInstallProgress(): {
  progress: Partial<Record<SetupProgress['target'], SetupProgress>>
  install: (target: Installable) => Promise<void>
} {
  const { progress, install } = useSetup()
  return { progress, install }
}
