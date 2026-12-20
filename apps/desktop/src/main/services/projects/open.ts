import { BrowserWindow, dialog, shell, type WebContents } from 'electron'
import { access, stat } from 'fs/promises'
import { basename, join } from 'path'
import type { Project, ProjectKind } from '@shared/models'
import { getUserEnv } from '../agents/shell-env'
import { isForgeFolder } from './manage'
import { nameFromPrompt } from './naming'
import { scaffoldProject } from './scaffold'
import { scaffoldDesignProject, scaffoldMotionProject } from './scaffold-empty'
import { stackForPrompt } from './stack'
import { approveRun, approveStart, askBeforeFirstRun, prepareProject } from './setup'
import { addProject, getProject, listProjects } from './store'

// Making, opening and approving projects: the steps behind the project buttons.

/** Makes a new project from the person's first prompt and starts setting it up. */
export async function createProjectFromPrompt(
  prompt: string,
  kind: ProjectKind = 'web'
): Promise<Project> {
  const name = nameFromPrompt(prompt)
  // A video or design project has no site: nothing to install or start.
  if (kind === 'motion')
    return addProject(name, await scaffoldMotionProject(name, await getUserEnv()), { kind })
  if (kind === 'design')
    return addProject(name, await scaffoldDesignProject(name, await getUserEnv()), { kind })
  // Nothing is installed or started here: the AI does both with the person's first message
  // (run_server), so Forge and the AI never start the same app at once.
  // A mobile or desktop app: its starter, started the way its start file says (Forge wrote it).
  if (kind === 'mobile' || kind === 'desktop') {
    const stack = kind === 'mobile' ? 'expo' : 'electron'
    const project = await addProject(name, await scaffoldProject(name, await getUserEnv(), stack), {
      kind
    })
    await approveStart(project)
    return project
  }
  return addProject(name, await scaffoldProject(name, await getUserEnv(), stackForPrompt(prompt)))
}

/** Asks the person for a folder, without adding it yet (null when they cancel). */
export async function pickProjectFolder(
  sender: WebContents
): Promise<{ path: string; name: string } | null> {
  const win = BrowserWindow.fromWebContents(sender)
  const pick = await dialog.showOpenDialog(win!, {
    title: 'Choose a folder for your project',
    properties: ['openDirectory']
  })
  const dir = pick.filePaths[0]
  if (pick.canceled || !dir) return null
  return { path: dir, name: basename(dir) }
}

/** Adds an existing folder as a project; it may be empty. */
export async function addFolderProject(dir: string): Promise<Project> {
  const info = await stat(dir).catch(() => null)
  if (!info?.isDirectory()) throw new Error('That folder is gone. Choose another one.')
  // A folder Forge can't start on its own yet (plain HTML, PHP, anything without a
  // package.json or start file): the AI works out how, as for a project from GitHub.
  const known = await Promise.any(
    ['package.json', '.forge/start.json'].map((f) => access(join(dir, f)))
  ).then(
    () => true,
    () => false
  )
  const added = !(await listProjects()).some((p) => p.path === dir)
  const project = await addProject(basename(dir), dir, { needsSetup: !known })
  // Picking a folder isn't vouching for its scripts (it may have been downloaded): the
  // person checks how it starts on the approval card before Forge runs anything, as for
  // a project cloned from GitHub.
  if (added) await askBeforeFirstRun(project)
  void prepareProject(await getProject(project.id))
  return project
}

/** Asks the person for a website folder and adds it to Forge (null when they cancel). */
export async function openProjectFolder(sender: WebContents): Promise<Project | null> {
  const picked = await pickProjectFolder(sender)
  return picked ? addFolderProject(picked.path) : null
}

/** Records the person's OK to run the project's code, then starts it. */
export async function approveRunAndStart(projectId: string, fingerprint: string): Promise<void> {
  const project = await getProject(projectId)
  await approveRun(project, fingerprint)
  void prepareProject(await getProject(project.id))
}

/** Shows the project's folder in Finder. */
export async function revealProject(projectId: string): Promise<void> {
  shell.showItemInFolder((await getProject(projectId)).path)
}

/** True when the project's folder may be moved to the Trash (Forge made it). */
export async function canTrashProject(projectId: string): Promise<boolean> {
  return isForgeFolder((await getProject(projectId)).path)
}
