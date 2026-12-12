import type { SetupStep, StepState } from '@shared/models'
import { useProjects } from '@renderer/stores/projects'

/** A new project's setup steps (files, install, preview), how far each got, and why one failed. */
export function useProjectSetup(projectId: string): {
  setup: Record<SetupStep, StepState> | undefined
  error: string | null
  logs: () => string
} {
  const setup = useProjects((s) => s.setup[projectId])
  const error = useProjects((s) => s.setupError[projectId] ?? null)
  const logs = (): string => (useProjects.getState().logs[projectId] ?? []).join('\n')
  return { setup, error, logs }
}
