import { spawnTool as spawn } from '../../lib/spawn'
import { shellCommand } from '../../lib/platform'
import { createInterface } from 'readline'
import { access } from 'fs/promises'
import { join } from 'path'
import type { Project } from '@shared/models'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { onAttachedStopped, startPreview } from '../preview/dev-server'
import { PHONE_PROCESS, startProcess } from '../preview/processes'
import { findPackageManager, readStartConfig } from './package-manager'
import { check } from './run-approval'
import { getProject } from './store'

// Getting a project running: install what it needs, then start its preview, once
// Forge may run its commands (see run-approval.ts).

export {
  afterReply,
  approveRun,
  approveStart,
  holdRunInputs,
  isRunInput,
  runApprovedNow,
  runApproval,
  runBlocked,
  runFingerprint,
  UNLISTED_CHANGES,
  type TurnRunState
} from './run-approval'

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
          code === 0 ? resolve() : reject(new Error("Couldn't install what the site needs."))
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
 * With `attach` (the default), a dev server already running from the project's folder
 * is shown instead of starting a second one.
 */
export function prepareProject(project: Project, opts: { attach?: boolean } = {}): Promise<void> {
  const pending = installing.get(project.id)
  if (pending) return pending

  const job = (async () => {
    const env = await getUserEnv()
    const step = (
      s: 'install' | 'preview',
      state: 'running' | 'done' | 'failed',
      message?: string
    ): void => emit('project:setup', { projectId: project.id, step: s, state, message })

    const blocked = await check(project)
    if (blocked) {
      emit('preview:status', {
        projectId: project.id,
        status: { state: 'failed' as const, message: blocked.message, approve: blocked.approve }
      })
      return
    }
    const config = await readStartConfig(project.path)

    if (!(await hasDependencies(project.path))) {
      step('install', 'running')
      try {
        await install(project, env, config?.install)
        step('install', 'done')
      } catch (e) {
        step('install', 'failed', (e as Error).message)
        // The preview shows why, with a way on (the AI fixes it, or try again).
        emit('preview:status', {
          projectId: project.id,
          status: { state: 'failed', message: (e as Error).message }
        })
        return
      }
    } else {
      step('install', 'done')
    }

    step('preview', 'running')
    const status = await startPreview(project.id, project.path, project.path, {
      attach: opts.attach ?? true
    })
    if (status.state === 'running') step('preview', 'done')
    else step('preview', 'failed', status.state === 'failed' ? status.message : undefined)
    // A mobile app next to the website, and the project's other processes, run beside it.
    if (config?.phone) void startProcess(project.id, PHONE_PROCESS, project.path, config.phone)
    for (const [name, command] of Object.entries(config?.also ?? {}))
      void startProcess(project.id, name, project.path, command, false)
  })().finally(() => installing.delete(project.id))

  installing.set(project.id, job)
  return job
}

// A server Forge was showing (but didn't start) stopped: start Forge's own in its place.
onAttachedStopped((projectId) => {
  void getProject(projectId)
    .then((p) => prepareProject(p, { attach: false }))
    .catch(() => null)
})
