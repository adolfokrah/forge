import type { Project } from '@shared/models'
import { useHostingPlan } from '@renderer/queries/hosting'
import { useProjectList } from '@renderer/queries/projects'

/** Every project (to list its live site) and whether the plan is Pro. */
export function useHosting(): { projects: Project[]; pro: boolean } {
  const { projects } = useProjectList()
  const plan = useHostingPlan()
  const pro = plan?.plan === 'pro'
  return { projects, pro }
}
