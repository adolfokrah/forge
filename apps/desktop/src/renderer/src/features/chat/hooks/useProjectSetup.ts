import type { SetupStep, StepState } from '@shared/models'
import { useProjects } from '@renderer/stores/projects'

/** A new project's setup steps (files, install, preview) and how far each got. */
export function useProjectSetup(projectId: string): {
  setup: Record<SetupStep, StepState> | undefined
} {
  const setup = useProjects((s) => s.setup[projectId])
  return { setup }
}
