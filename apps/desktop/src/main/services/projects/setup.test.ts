import { beforeEach, describe, expect, it, vi } from 'vitest'
import { access, mkdir, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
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
  startPreview: async () => ({ state: 'running', url: 'http://127.0.0.1:5173/' })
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
const { approveStart, prepareProject, runBlocked } = await import('./setup')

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
    expect(statuses[0].status.message).toMatch(/isn’t set up yet/)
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

  it('keeps projects from before approvals working', async () => {
    const p = await repo({})
    expect(await runBlocked(p)).toBeNull()
    expect(projects.get(p.id)!.approvedStart).toMatch(/^[0-9a-f]{64}$/)
    expect(await runBlocked(p)).toBeNull()
  })
})
