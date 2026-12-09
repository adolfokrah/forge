import { spawnTool as spawn } from '../../lib/spawn'
import { shellCommand } from '../../lib/platform'
import { createInterface } from 'readline'
import { access } from 'fs/promises'
import { join } from 'path'
import type { Project } from '@shared/models'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { startPreview } from '../preview/dev-server'
import { findPackageManager, readStartConfig } from './package-manager'
import { getProject, updateProject } from './store'

const installing = new Map<string, Promise<void>>()

function install(project: Project, env: NodeJS.ProcessEnv, command?: string): Promise<void> {
  const log = (line: string): void => emit('preview:log', { projectId: project.id, line })
  return new Promise((resolve, reject) => {
    findPackageManager(env, project.path)
      .then((found) => {
        const [bin, args] = command ? shellCommand(command) : [found.bin, found.install]
        log(command ? `$ ${command}` : `$ ${found.name} ${found.install.join(' ')}`)
        const proc = spawn(bin, args, { cwd: project.path, env, stdio: 'pipe' })
        for (const s of [proc.stdout, proc.stderr]) {
          createInterface({ input: s }).on('line', log)
        }
        proc.on('error', reject)
        proc.on('exit', (code) =>
          code === 0
            ? resolve()
            : reject(new Error("Couldn't install what the site needs. Open Logs to see why."))
        )
      })
      .catch(reject)
  })
}

/** True when there is nothing to install: already installed, or a plain HTML site. */
async function hasDependencies(dir: string): Promise<boolean> {
  const has = (f: string): Promise<boolean> =>
    access(join(dir, f)).then(
      () => true,
      () => false
    )
  return (await has('node_modules')) || !(await has('package.json'))
}

/**
 * Installs packages if needed, then starts the preview. Progress goes out as
 * `project:setup` events. Safe to call again: a running setup is reused.
 */
export function prepareProject(project: Project): Promise<void> {
  const pending = installing.get(project.id)
  if (pending) return pending

  const job = (async () => {
    const env = await getUserEnv()
    const step = (
      s: 'install' | 'preview',
      state: 'running' | 'done' | 'failed',
      message?: string
    ): void => emit('project:setup', { projectId: project.id, step: s, state, message })

    // A project opened from GitHub waits until the AI has saved how to start it.
    const config = await readStartConfig(project.path)
    const fresh = await getProject(project.id).catch(() => project)
    if (fresh.needsSetup && !config) {
      const status = {
        state: 'failed' as const,
        message: 'This project isn’t set up yet. Ask Forge to “get this project running”.'
      }
      emit('preview:status', { projectId: project.id, status })
      return
    }
    if (fresh.needsSetup) await updateProject(project.id, { needsSetup: false })

    if (!(await hasDependencies(project.path))) {
      step('install', 'running')
      try {
        await install(project, env, config?.install)
        step('install', 'done')
      } catch (e) {
        step('install', 'failed', (e as Error).message)
        return
      }
    } else {
      step('install', 'done')
    }

    step('preview', 'running')
    const status = await startPreview(project.id, project.path)
    if (status.state === 'running') step('preview', 'done')
    else step('preview', 'failed', status.state === 'failed' ? status.message : undefined)
  })().finally(() => installing.delete(project.id))

  installing.set(project.id, job)
  return job
}
