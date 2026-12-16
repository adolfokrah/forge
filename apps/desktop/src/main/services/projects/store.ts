import { mkdir, readFile, writeFile, rename } from 'fs/promises'
import { dirname } from 'path'
import { randomUUID } from 'crypto'
import type { Project, ProjectKind } from '@shared/models'
import { indexFile } from './paths'
import { applyProjectDefaults } from '../settings/app-settings'

interface IndexFile {
  version: 1
  projects: Project[]
}

let cache: IndexFile | null = null
let writing: Promise<void> = Promise.resolve()

async function load(): Promise<IndexFile> {
  if (cache) return cache
  try {
    cache = JSON.parse(await readFile(indexFile(), 'utf-8')) as IndexFile
  } catch {
    cache = { version: 1, projects: [] }
  }
  return cache
}

/** Writes are queued and atomic (temp file + rename), so a crash never leaves half a file. */
function save(data: IndexFile): Promise<void> {
  writing = writing.then(async () => {
    const file = indexFile()
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file + '.tmp', JSON.stringify(data, null, 2))
    await rename(file + '.tmp', file)
  })
  return writing
}

export async function listProjects(): Promise<Project[]> {
  const { projects } = await load()
  return [...projects].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export async function getProject(id: string): Promise<Project> {
  const project = (await load()).projects.find((p) => p.id === id)
  if (!project) throw new Error('That project no longer exists.')
  return project
}

export async function addProject(
  name: string,
  path: string,
  opts: { needsSetup?: boolean; kind?: ProjectKind } = {}
): Promise<Project> {
  const data = await load()
  const existing = data.projects.find((p) => p.path === path)
  if (existing) return existing
  const now = new Date().toISOString()
  const project: Project = {
    id: randomUUID(),
    name,
    path,
    createdAt: now,
    updatedAt: now,
    sessions: {},
    ...(opts.kind && opts.kind !== 'web' ? { kind: opts.kind } : {}),
    ...(opts.needsSetup ? { needsSetup: true } : { approvedStart: '' })
  }
  data.projects.push(project)
  await save(data)
  applyProjectDefaults(project.id)
  return project
}

export async function updateProject(
  id: string,
  patch: Partial<
    Pick<
      Project,
      | 'name'
      | 'kind'
      | 'sessions'
      | 'needsSetup'
      | 'approvedStart'
      | 'approvalVersion'
      | 'pendingRun'
    >
  >
): Promise<Project> {
  const data = await load()
  const project = data.projects.find((p) => p.id === id)
  if (!project) throw new Error('That project no longer exists.')
  Object.assign(project, patch, { updatedAt: new Date().toISOString() })
  await save(data)
  return project
}

/** Takes a project off Forge's list. Its folder is left alone. */
export async function removeProject(id: string): Promise<Project> {
  const data = await load()
  const project = data.projects.find((p) => p.id === id)
  if (!project) throw new Error('That project no longer exists.')
  data.projects = data.projects.filter((p) => p.id !== id)
  await save(data)
  return project
}
