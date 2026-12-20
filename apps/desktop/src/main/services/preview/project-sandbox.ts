import { homedir } from 'os'
import { join } from 'path'
import { SANDBOX_EXEC } from '../agents/opencode/sandbox'
import { getPermissionLevel } from '../settings/permissions'
import { dbFile, indexFile } from '../projects/paths'
import { listProjects } from '../projects/store'
import { ownAppData } from './project-app-data'
import { projectSandboxProfile } from './project-sandbox-profile'

// Starts a project's own commands inside the macOS sandbox (project-sandbox-profile.ts)
// in "Always ask" and "Auto". "Skip" lets everything run as it is, and so do Windows and
// Linux, which have no sandbox Forge can start a command in.

/** True when a project's commands run in the sandbox on this computer at this level. */
export function projectSandboxOn(projectId: string, platform = process.platform): boolean {
  return platform === 'darwin' && getPermissionLevel(projectId) !== 'skip'
}

/** Forge's database (with SQLite's side files) and project index. */
function forgeFiles(): string[] {
  const db = dbFile()
  return [db, `${db}-wal`, `${db}-shm`, `${db}-journal`, indexFile()]
}

/**
 * The program and arguments that run `bin args` for a project: inside the sandbox when
 * it is on, else unchanged. `projectId` is the real project (its permission level counts,
 * also for a saved version's preview); `dir` is where it runs; `projectDir` the project
 * itself (different for a saved version's preview).
 */
export async function inProjectSandbox(
  projectId: string,
  dir: string,
  bin: string,
  args: string[],
  projectDir = dir
): Promise<[string, string[]]> {
  if (!projectSandboxOn(projectId)) return [bin, args]
  const others = (await listProjects().catch(() => []))
    .filter((p) => p.id !== projectId)
    .map((p) => p.path)
  const profile = projectSandboxProfile({
    cwd: dir,
    keep: projectDir === dir ? [] : [projectDir],
    otherProjects: others,
    appData: await ownAppData(projectId, dir, join(homedir(), 'Library/Application Support')),
    forgeFiles: forgeFiles()
  })
  return [SANDBOX_EXEC, ['-p', profile, bin, ...args]]
}
