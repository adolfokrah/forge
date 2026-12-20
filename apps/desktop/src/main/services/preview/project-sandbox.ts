import { readFile } from 'fs/promises'
import { join } from 'path'
import { SANDBOX_EXEC } from '../agents/opencode/sandbox'
import { getPermissionLevel } from '../settings/permissions'
import { listProjects } from '../projects/store'
import { projectSandboxProfile } from './project-sandbox-profile'

// Starts a project's own commands inside the macOS sandbox (project-sandbox-profile.ts)
// in "Always ask" and "Auto". "Skip" lets everything run as it is, and so do Windows and
// Linux, which have no sandbox Forge can start a command in.

/** True when a project's commands run in the sandbox on this computer at this level. */
export function projectSandboxOn(projectId: string, platform = process.platform): boolean {
  return platform === 'darwin' && getPermissionLevel(projectId) !== 'skip'
}

/** package.json's productName and name, the folders a desktop app keeps its data in. */
async function appNames(dir: string): Promise<string[]> {
  try {
    const pkg = JSON.parse(await readFile(join(dir, 'package.json'), 'utf-8')) as {
      name?: unknown
      productName?: unknown
    }
    return [pkg.productName, pkg.name].filter((n): n is string => typeof n === 'string')
  } catch {
    return []
  }
}

/**
 * The program and arguments that run `bin args` for a project: inside the sandbox when
 * it is on, else unchanged. `dir` is where it runs; `projectDir` the project itself
 * (different for a saved version's preview).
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
    appNames: await appNames(dir)
  })
  return [SANDBOX_EXEC, ['-p', profile, bin, ...args]]
}
