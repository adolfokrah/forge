import { addProject, listProjects } from './store'
import { scaffoldProject } from './scaffold'
import { getUserEnv } from '../agents/shell-env'
import { setAppSettings } from '../settings/app-settings'
import { saveVersion } from '../history/git'

/**
 * End-to-end test runs only (lib/e2e.ts): one sample project from the bundled starter,
 * no preview server started on open (nothing is installed), and a hook the tests use to
 * save a version the way an AI reply does.
 */
export async function seedForE2E(): Promise<void> {
  setAppSettings({ autoStartPreview: false })
  if (!(await listProjects()).length) {
    const dir = await scaffoldProject('Sample Shop', await getUserEnv())
    await addProject('Sample Shop', dir)
  }
  ;(globalThis as Record<string, unknown>).__forgeE2E = {
    saveVersion: async (title: string): Promise<boolean> => {
      const [project] = await listProjects()
      return project ? saveVersion(project.path, project.id, title) : false
    }
  }
}
