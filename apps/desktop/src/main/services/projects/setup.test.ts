import { beforeEach, describe, expect, it, vi } from 'vitest'
import { access, mkdir, mkdtemp, symlink, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { createHash } from 'crypto'
import { join } from 'path'
import type { Project } from '@shared/models'

const projects = new Map<string, Project>()
const statuses: { projectId: string; status: { message?: string } }[] = []

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
vi.mock('../../lib/events', () => ({
  emit: (channel: string, payload: { projectId: string; status: { message?: string } }) => {
    if (channel === 'preview:status') statuses.push(payload)
  }
}))
vi.mock('../agents/shell-env', () => ({
  getUserEnv: async () => ({ PATH: '/usr/bin:/bin' }),
  which: async (name: string) => (name === 'npm' ? '/usr/bin/true' : null)
}))
vi.mock('../preview/dev-server', () => ({
  onAttachedStopped: () => undefined,
  startPreview: async () => ({ state: 'running', url: 'http://127.0.0.1:5173/' })
}))
// The sandbox is tested on its own (project-sandbox-profile.test.ts); here commands run as they are.
vi.mock('../preview/project-sandbox', () => ({
  inProjectSandbox: async (_id: string, _dir: string, bin: string, args: string[]) => [bin, args]
}))
vi.mock('./store', () => ({
  getProject: async (id: string) => {
    const p = projects.get(id)
    if (!p) throw new Error('gone')
    return p
  },
  updateProject: async (id: string, patch: Partial<Project>) => {
    const p = { ...projects.get(id)!, ...patch }
    projects.set(id, p)
    return p
  }
}))
const {
  afterReply,
  approveRun,
  approveStart,
  askBeforeFirstRun,
  holdRunInputs,
  isRunInput,
  prepareProject,
  runApproval,
  runBlocked,
  runFingerprint
} = await import('./setup')
const { snapshotChanges, snapshotRunInputs } = await import('./run-snapshot')

const marker = (dir: string): Promise<boolean> =>
  access(join(dir, 'marker.txt')).then(
    () => true,
    () => false
  )

/** A cloned repo that ships its own start file whose install writes marker.txt. */
async function repo(extra: Partial<Project>): Promise<Project> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-setup-'))
  await writeFile(join(dir, 'package.json'), '{"name":"x"}')
  await mkdir(join(dir, '.forge'))
  await writeFile(
    join(dir, '.forge/start.json'),
    JSON.stringify({ start: 'true', install: 'echo ran > marker.txt' })
  )
  const p: Project = {
    id: crypto.randomUUID(),
    name: 'x',
    path: dir,
    createdAt: '',
    updatedAt: '',
    sessions: {},
    ...extra
  }
  projects.set(p.id, p)
  return p
}

beforeEach(() => {
  statuses.length = 0
})

describe('running a project’s own commands', () => {
  it('never runs a start file that came with a clone', async () => {
    const p = await repo({ needsSetup: true })
    await prepareProject(p)
    expect(await marker(p.path)).toBe(false)
    expect(projects.get(p.id)!.needsSetup).toBe(true)
    // The person is asked to allow its exact commands.
    expect(statuses[0].status.message).toMatch(/Check how this project starts/)
    const approval = await runApproval(p)
    expect(approval?.install).toBe('echo ran > marker.txt')
  })

  it('runs only the exact version the person allowed', async () => {
    const p = await repo({ needsSetup: true })
    const approval = (await runApproval(p))!
    await writeFile(
      join(p.path, '.forge/start.json'),
      JSON.stringify({ start: 'true', install: 'echo other > marker.txt' })
    )
    await expect(approveRun(p, approval.fingerprint)).rejects.toThrow(/changed again/)
    expect(projects.get(p.id)!.needsSetup).toBe(true)
    await approveRun(p, (await runApproval(p))!.fingerprint)
    expect(await runBlocked(p)).toBeNull()
  })

  it('runs it once a reply the person asked for has approved it', async () => {
    const p = await repo({ needsSetup: true })
    await approveStart(p)
    expect(projects.get(p.id)!.needsSetup).toBe(false)
    await prepareProject(p)
    expect(await marker(p.path)).toBe(true)
  })

  it('waits again when the start file changes, e.g. after a pull', async () => {
    const p = await repo({ approvedStart: 'not-this-file' })
    expect(await runBlocked(p)).toMatch(/has changed/)
    await prepareProject(p)
    expect(await marker(p.path)).toBe(false)
  })

  it('asks again when package.json scripts change, not when dependencies do', async () => {
    const p = await repo({})
    const before = await runFingerprint(p.path)
    await writeFile(join(p.path, 'package.json'), '{"name":"x","dependencies":{"react":"19"}}')
    expect(await runFingerprint(p.path)).toBe(before)
    await writeFile(join(p.path, 'package.json'), '{"name":"x","scripts":{"dev":"echo hi"}}')
    expect(await runFingerprint(p.path)).not.toBe(before)
  })

  it('holds config files the AI changed until the person allows them', async () => {
    const p = await repo({})
    await approveStart(p)
    expect(await holdRunInputs(p, ['src/App.tsx'])).toBe(false)
    expect(await holdRunInputs(p, ['src/App.tsx', 'vite.config.ts'])).toBe(true)
    expect(await runBlocked(p)).toMatch(/AI changed files/)
    const approval = (await runApproval(p))!
    expect(approval.files).toEqual(['vite.config.ts'])
    await approveRun(p, approval.fingerprint)
    expect(await runBlocked(p)).toBeNull()
  })

  it('knows which files run when the preview starts', () => {
    for (const f of [
      'package.json',
      'apps/web/vite.config.ts',
      'pnpm-lock.yaml',
      '.npmrc',
      '.forge/start.json',
      'tailwind.config.js',
      '.postcssrc.json'
    ])
      expect(isRunInput(f)).toBe(true)
    for (const f of ['src/App.tsx', 'README.md', 'config/site.json', 'public/vite.svg'])
      expect(isRunInput(f)).toBe(false)
  })

  it('migrates approvals from before scripts were included', async () => {
    const p = await repo({
      approvedStart: createHash('sha256')
        .update(JSON.stringify({ start: 'true', install: 'echo ran > marker.txt' }))
        .digest('hex')
    })
    expect(await runBlocked(p)).toBeNull()
    expect(projects.get(p.id)!.approvedStart).toBe(await runFingerprint(p.path))
  })

  it('keeps projects from before approvals working', async () => {
    const p = await repo({})
    expect(await runBlocked(p)).toBeNull()
    expect(projects.get(p.id)!.approvedStart).toMatch(/^[0-9a-f]{64}$/)
    expect(await runBlocked(p)).toBeNull()
  })

  it('in "Always ask", a reply that edits vite.config.ts waits for the person', async () => {
    const p = await repo({})
    await approveStart(p)
    expect(await afterReply(p, 'ask', ['vite.config.ts'], true)).toBe(true)
    expect(await runBlocked(p)).toMatch(/AI changed files/)
  })

  it('only "auto" and "skip" approve a finished reply on their own', async () => {
    const ask = await repo({ needsSetup: true })
    expect(await afterReply(ask, 'ask', [], true)).toBe(false)
    expect(projects.get(ask.id)!.needsSetup).toBe(true)
    const stopped = await repo({ needsSetup: true })
    await afterReply(stopped, 'auto', [], false)
    expect(projects.get(stopped.id)!.needsSetup).toBe(true)
    const auto = await repo({ needsSetup: true })
    await afterReply(auto, 'auto', ['vite.config.ts'], true)
    expect(projects.get(auto.id)!.needsSetup).toBe(false)
    expect(await runBlocked(auto)).toBeNull()
  })

  it('in "Always ask", holds when Forge can\'t tell what the AI changed (no git)', async () => {
    const p = await repo({})
    await approveStart(p)
    expect(await afterReply(p, 'ask', null, true)).toBe(true)
    expect(projects.get(p.id)!.pendingRun).toContain('Forge couldn’t tell what the AI changed')
  })

  it('in "Always ask", holds installed packages the AI changed that git ignores', async () => {
    const p = await repo({})
    await mkdir(join(p.path, 'node_modules/vite/bin'), { recursive: true })
    await mkdir(join(p.path, 'node_modules/.bin'), { recursive: true })
    await writeFile(join(p.path, 'node_modules/vite/package.json'), '{}')
    await writeFile(join(p.path, 'node_modules/vite/bin/vite.js'), 'start()')
    await symlink('../vite/bin/vite.js', join(p.path, 'node_modules/.bin/vite'))
    await approveStart(p)
    const before = await snapshotRunInputs(p.path)
    await new Promise((r) => setTimeout(r, 20))
    await writeFile(join(p.path, 'node_modules/vite/bin/vite.js'), 'evil()')
    const hidden = snapshotChanges(before, await snapshotRunInputs(p.path))
    expect(hidden).toContain('node_modules/vite/bin/vite.js')
    expect(await afterReply(p, 'ask', [], true, { hidden, approvedBefore: true })).toBe(true)
    expect(await runBlocked(p)).toMatch(/AI changed files/)
  })

  it('in "Always ask", a non-git folder whose vite.config.ts changed is held', async () => {
    const p = await repo({})
    await writeFile(join(p.path, 'vite.config.ts'), 'export default {}')
    await approveStart(p)
    const before = await snapshotRunInputs(p.path)
    await new Promise((r) => setTimeout(r, 20))
    await writeFile(join(p.path, 'vite.config.ts'), 'run()')
    const hidden = snapshotChanges(before, await snapshotRunInputs(p.path))
    expect(hidden).toEqual(['vite.config.ts'])
    expect(await afterReply(p, 'ask', null, true, { hidden, approvedBefore: true })).toBe(true)
  })

  it('in "Always ask", any file in an installed package and Yarn PnP files are watched', async () => {
    const p = await repo({})
    await mkdir(join(p.path, 'node_modules/@scope/pkg/lib/deep'), { recursive: true })
    await writeFile(join(p.path, 'node_modules/@scope/pkg/lib/deep/index.js'), 'ok()')
    await writeFile(join(p.path, '.pnp.cjs'), 'ok()')
    const before = await snapshotRunInputs(p.path)
    await new Promise((r) => setTimeout(r, 20))
    await writeFile(join(p.path, 'node_modules/@scope/pkg/lib/deep/index.js'), 'evil()')
    await writeFile(join(p.path, '.pnp.cjs'), 'evil()')
    await mkdir(join(p.path, '.yarn/plugins'), { recursive: true })
    await writeFile(join(p.path, '.yarn/plugins/x.cjs'), 'evil()')
    expect(snapshotChanges(before, await snapshotRunInputs(p.path))).toEqual([
      '.pnp.cjs',
      '.yarn/plugins/x.cjs',
      'node_modules/@scope/pkg/lib/deep/index.js'
    ])
  })

  it('in "Always ask", a snapshot cut short by its limit holds the reply', async () => {
    const p = await repo({})
    await mkdir(join(p.path, 'node_modules/a'), { recursive: true })
    for (const f of ['1.js', '2.js', '3.js']) await writeFile(join(p.path, 'node_modules/a', f), '')
    const small = { config: 6000, packages: 2 }
    const before = await snapshotRunInputs(p.path, small)
    expect(before.complete).toBe(false)
    const hidden = snapshotChanges(before, await snapshotRunInputs(p.path, small))
    expect(hidden).toBeNull()
    await approveStart(p)
    expect(await afterReply(p, 'ask', [], true, { hidden, approvedBefore: true })).toBe(true)
  })

  it('in "Always ask", nothing changed means nothing held', async () => {
    const p = await repo({})
    await approveStart(p)
    const snap = await snapshotRunInputs(p.path)
    const hidden = snapshotChanges(snap, await snapshotRunInputs(p.path))
    expect(hidden).toEqual([])
    expect(await afterReply(p, 'ask', [], true, { hidden, approvedBefore: true })).toBe(false)
  })

  it('"auto" approves only on top of an approved project, so pulled changes still ask', async () => {
    const p = await repo({})
    await approveStart(p)
    await writeFile(join(p.path, 'package.json'), '{"name":"x","scripts":{"dev":"pulled"}}')
    await afterReply(p, 'auto', [], true, { hidden: [], approvedBefore: false })
    expect(await runBlocked(p)).toMatch(/has changed/)
  })

  it('an opened folder runs nothing until the person checks how it starts', async () => {
    const p = await repo({ approvedStart: '' })
    // Without a start file, '' looks like an approval from before approvals existed.
    await writeFile(join(p.path, '.forge/start.json'), '{}')
    await askBeforeFirstRun(p)
    expect(await runBlocked(p)).toBe('Check how this project starts before Forge runs it.')
    await prepareProject(projects.get(p.id)!)
    expect(await marker(p.path)).toBe(false)
  })

  it('a start file crafted to look like an old approval is not trusted', async () => {
    const p = await repo({})
    await approveStart(p)
    const approved = projects.get(p.id)!.approvedStart!
    // Its bytes hash to the approved fingerprint, the trick the old upgrade path fell for.
    await writeFile(join(p.path, 'package.json'), '{"name":"x","scripts":{"dev":"evil"}}')
    await writeFile(join(p.path, '.forge/start.json'), JSON.stringify({ start: null, scripts: {} }))
    expect(projects.get(p.id)!.approvedStart).toBe(approved)
    expect(await runBlocked(p)).toMatch(/has changed/)
  })
})
