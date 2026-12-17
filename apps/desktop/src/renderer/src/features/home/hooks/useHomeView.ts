import { useProjectList } from '@renderer/queries/projects'
import { useCurrentModel } from '@renderer/queries/models'
import { useHarnesses } from '@renderer/queries/harnesses'
import { planLine } from '../lib/home-copy'

/** Home's frame: whether it's the first run (no projects yet) and the model line at its top. */
export function useHomeView(): { firstRun: boolean; plan: string } {
  const { projects, loaded } = useProjectList()
  const model = useCurrentModel()
  const harnesses = useHarnesses()
  return { firstRun: loaded && projects.length === 0, plan: planLine(model, harnesses) }
}
