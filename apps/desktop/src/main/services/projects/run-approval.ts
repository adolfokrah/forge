import { readFile } from 'fs/promises'
import { createHash } from 'crypto'
import { join } from 'path'
import type { PermissionLevel, Project, RunApproval } from '@shared/models'
import { emit } from '../../lib/events'
import { readStartConfig, START_FILE } from './package-manager'
import { getProject, updateProject } from './store'

// Whether Forge may run a project's own commands. What starting the preview runs is
// fingerprinted, and the person approves each version of it before Forge runs it.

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
    // Artifacts frames are sketches shown on the board, never run.
    (p.startsWith('.forge/') && !p.startsWith('.forge/artifacts/')) ||
    p.split('/').includes('node_modules') ||
    /^(package\.json|package-lock\.json|npm-shrinkwrap\.json|pnpm-lock\.yaml|pnpm-workspace\.yaml|yarn\.lock|bun\.lockb?|bunfig\.toml|\.npmrc|\.yarnrc(\.yml)?)$/.test(
      name
    ) ||
    /\.config\.(js|cjs|mjs|ts|mts|cts)$/.test(name) ||
    /^\.(postcssrc|babelrc)(\.\w+)?$/.test(name)
  )
}

type Blocked = { message: string; approve: boolean }

const APPROVAL_VERSION = 2

/** Why the project's commands may not run yet (and whether the person can approve), or null. */
export async function check(project: Project): Promise<Blocked | null> {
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
  // checked the start file: trust what they already ran, once. After that only the
  // fingerprint counts (a start file can't be made to look like an old approval).
  if (
    fresh.approvalVersion !== APPROVAL_VERSION &&
    (fresh.approvedStart === undefined ||
      fresh.approvedStart === (await startFileHash(project.path)))
  ) {
    await updateProject(project.id, {
      approvedStart: fingerprint,
      approvalVersion: APPROVAL_VERSION
    })
    return null
  }
  if (fresh.approvedStart !== fingerprint)
    return {
      message: fresh.approvedStart
        ? 'How this project starts has changed. Check it before Forge runs it.'
        : 'Check how this project starts before Forge runs it.',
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
    phone: config?.phone ?? null,
    also: config?.also ?? {},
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
  await updateProject(project.id, {
    needsSetup: false,
    approvedStart: fingerprint,
    approvalVersion: APPROVAL_VERSION,
    pendingRun: []
  })
}

/**
 * A project Forge didn't make (a folder the person opened): nothing it runs is approved
 * yet, and it isn't mistaken for one from before approvals existed (those are trusted once).
 */
export async function askBeforeFirstRun(project: Project): Promise<void> {
  await updateProject(project.id, { approvedStart: '', approvalVersion: APPROVAL_VERSION })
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
    approvalVersion: APPROVAL_VERSION,
    pendingRun: []
  })
}

/** True when what the project would run now is already approved (taken before an AI reply). */
export async function runApprovedNow(project: Project): Promise<boolean> {
  const fresh = await getProject(project.id).catch(() => project)
  if (fresh.needsSetup || fresh.pendingRun?.length) return false
  return (await check(fresh)) === null
}

/** Shown on the card when Forge can't list what the AI changed (no git, or git failed). */
export const UNLISTED_CHANGES = 'Forge couldn’t tell what the AI changed'

/**
 * In "Always ask" mode, files the AI changed that run on start wait for the person.
 * `extra` entries (files git can't see, or a note that the changes couldn't be listed)
 * always hold.
 */
export async function holdRunInputs(
  project: Project,
  changed: string[],
  extra: string[] = []
): Promise<boolean> {
  const all = [...changed.filter(isRunInput), ...extra]
  if (!all.length) return false
  // Installed packages are listed as one line, not one per package.
  const inModules = (f: string): boolean =>
    f.replace(/\\/g, '/').split('/').includes('node_modules')
  const packages = all.filter(inModules).length
  const files = all.filter((f) => !inModules(f))
  if (packages) files.push(`node_modules (installed packages, ${packages} changed)`)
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

/** What a reply changed that git can't show, and whether the project was approved before it. */
export interface TurnRunState {
  /** Run inputs that changed outside git's view (node_modules, configs in non-git folders); null when unknown. */
  hidden: string[] | null
  /** What the project ran was approved when the reply started. */
  approvedBefore: boolean
}

/**
 * After an AI reply, decides whether what it changed may run. `level` is the permission
 * level when the reply started. "Always ask": scripts, config files, lockfiles and
 * installed packages it changed wait for the person on a card, and so does everything
 * when Forge can't tell what changed. "Skip" lets the AI act on its own, so a finished
 * reply approves what it left. "Auto" does too, but only on top of a project that was
 * already approved, so changes that came some other way (a pull) still need the person.
 * Returns true when the preview must wait instead of starting.
 */
export async function afterReply(
  project: Project,
  level: PermissionLevel,
  changed: string[] | null,
  finished: boolean,
  turn: TurnRunState = { hidden: [], approvedBefore: true }
): Promise<boolean> {
  if (level === 'ask') {
    const extra = [...(turn.hidden ?? [])]
    if (changed === null || turn.hidden === null) extra.push(UNLISTED_CHANGES)
    return holdRunInputs(project, changed ?? [], extra)
  }
  if (finished && (level === 'skip' || turn.approvedBefore))
    await approveStart(project).catch(() => null)
  return false
}
