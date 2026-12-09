import { spawnTool as spawn } from '../../lib/spawn'
import { shellCommand } from '../../lib/platform'
import { createInterface } from 'readline'
import { access, readFile } from 'fs/promises'
import { createHash } from 'crypto'
import { join } from 'path'
import type { PermissionLevel, Project, RunApproval } from '@shared/models'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { onAttachedStopped, startPreview } from '../preview/dev-server'
import { findPackageManager, readStartConfig, START_FILE } from './package-manager'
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

/** What older versions of Forge approved: SHA-256 of the start file alone, '' for none. */
async function startFileHash(dir: string): Promise<string> {
  try {
    return createHash('sha256')
      .update(await readFile(join(dir, START_FILE)))
      .digest('hex')
  } catch {
    return ''
  }
}

/** package.json's scripts, or null when there's no package.json or it doesn't parse. */
async function readScripts(dir: string): Promise<Record<string, string> | null> {
  try {
    const pkg = JSON.parse(await readFile(join(dir, 'package.json'), 'utf-8')) as {
      scripts?: Record<string, unknown>
    }
    return Object.fromEntries(
      Object.entries(pkg.scripts ?? {}).filter(
        (e): e is [string, string] => typeof e[1] === 'string'
      )
    )
  } catch {
    return null
  }
}

/**
 * Fingerprint of what starting the preview runs: the start file and package.json's
 * scripts. Dependencies aren't part of it, so adding a package needs no new approval.
 * `startDir` is where the start file comes from (an old version runs the project's).
 */
export async function runFingerprint(dir: string, startDir = dir): Promise<string> {
  const start = await readFile(join(startDir, START_FILE), 'utf-8').catch(() => null)
  // A package.json that doesn't parse still counts, byte for byte.
  const scripts =
    (await readScripts(dir)) ??
    (await readFile(join(dir, 'package.json'), 'utf-8').catch(() => null))
  return createHash('sha256').update(JSON.stringify({ start, scripts })).digest('hex')
}

/**
 * Files whose changes decide what runs when the preview starts: package files and
 * lockfiles, package-manager settings, tool config files, Forge's start file and
 * installed packages. A config file can also import other files the AI changed; those
 * aren't tracked, and a dev server that's already running reloads its config by itself.
 */
export function isRunInput(path: string): boolean {
  const p = path.replace(/\\/g, '/')
  const name = p.split('/').pop() ?? ''
  return (
    p.startsWith('.forge/') ||
    p.split('/').includes('node_modules') ||
    /^(package\.json|package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|yarn\.lock|bun\.lockb?|bunfig\.toml|\.npmrc|\.yarnrc(\.yml)?)$/.test(
      name
    ) ||
    /\.config\.(js|cjs|mjs|ts|mts|cts)$/.test(name) ||
    /^\.(postcssrc|babelrc)(\.\w+)?$/.test(name)
  )
}

type Blocked = { message: string; approve: boolean }

async function check(project: Project): Promise<Blocked | null> {
  const fresh = await getProject(project.id).catch(() => project)
  const config = await readStartConfig(project.path)
  if (fresh.needsSetup && !config)
    return {
      message: 'This project isn’t set up yet. Ask Forge to “get this project running”.',
      approve: false
    }
  if (fresh.needsSetup)
    return { message: 'Check how this project starts before Forge runs it.', approve: true }
  if (fresh.pendingRun?.length)
    return {
      message:
        'The AI changed files that run when the preview starts. Check them before Forge runs them.',
      approve: true
    }
  const fingerprint = await runFingerprint(project.path)
  // Projects from before approvals existed, or approved by an older Forge that only
  // checked the start file: trust what they already ran.
  if (
    fresh.approvedStart === undefined ||
    fresh.approvedStart === (await startFileHash(project.path))
  ) {
    await updateProject(project.id, { approvedStart: fingerprint })
    return null
  }
  if (fresh.approvedStart !== fingerprint)
    return {
      message: 'How this project starts has changed. Check it before Forge runs it.',
      approve: true
    }
  return null
}

/** Why Forge won't run this project's commands yet, or null when it may. */
export async function runBlocked(project: Project): Promise<string | null> {
  return (await check(project))?.message ?? null
}

/** What the person is asked to allow, or null when nothing is waiting. */
export async function runApproval(project: Project): Promise<RunApproval | null> {
  const blocked = await check(project)
  if (!blocked?.approve) return null
  const fresh = await getProject(project.id).catch(() => project)
  const config = await readStartConfig(project.path)
  const scripts = (await readScripts(project.path)) ?? {}
  const shown = Object.fromEntries(
    Object.entries(scripts).filter(([k]) =>
      /^(pre|post)?(dev|start|install|prepare|build|preview)$/.test(k)
    )
  )
  return {
    fingerprint: await runFingerprint(project.path),
    install: config?.install ?? null,
    start: config?.start ?? null,
    scripts: shown,
    files: fresh.pendingRun ?? []
  }
}

/**
 * The person allowed what the card showed. Only that exact version is approved: if
 * anything changed since, they're asked again.
 */
export async function approveRun(project: Project, fingerprint: string): Promise<void> {
  if ((await runFingerprint(project.path)) !== fingerprint)
    throw new Error('How this project starts changed again. Check the new version.')
  await updateProject(project.id, { needsSetup: false, approvedStart: fingerprint, pendingRun: [] })
}

/**
 * Approves what the project runs now, without asking. Only for when the person chose
 * it themselves: they opened the folder, or let the AI act without asking ("auto" and
 * "skip" permissions) and its reply finished.
 */
export async function approveStart(project: Project): Promise<void> {
  const fresh = await getProject(project.id).catch(() => project)
  const config = await readStartConfig(project.path)
  // Still nothing saved on how to start it: the project stays not set up.
  if (fresh.needsSetup && !config) return
  await updateProject(project.id, {
    needsSetup: false,
    approvedStart: await runFingerprint(project.path),
    pendingRun: []
  })
}

/** In "Always ask" mode, files the AI changed that run on start wait for the person. */
export async function holdRunInputs(project: Project, changed: string[]): Promise<boolean> {
  const files = changed.filter(isRunInput)
  if (!files.length) return false
  const fresh = await getProject(project.id).catch(() => project)
  const pending = [...new Set([...(fresh.pendingRun ?? []), ...files])].sort()
  await updateProject(project.id, { pendingRun: pending })
  emit('preview:status', {
    projectId: project.id,
    status: {
      state: 'failed' as const,
      message:
        'The AI changed files that run when the preview starts. Check them before Forge runs them.',
      approve: true
    }
  })
  return true
}

/**
 * After an AI reply, decides whether what it changed may run. "Always ask": scripts,
 * config files and lockfiles it changed wait for the person on a card (a start file or
 * script that changed some other way is caught by the fingerprint). "Auto" and "skip"
 * let the AI act on its own, so a reply that finished approves what it left. Returns
 * true when the preview must wait instead of starting.
 */
export async function afterReply(
  project: Project,
  level: PermissionLevel,
  changed: string[] | null,
  finished: boolean
): Promise<boolean> {
  if (level === 'ask') return !!changed && (await holdRunInputs(project, changed))
  if (finished) await approveStart(project).catch(() => null)
  return false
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
