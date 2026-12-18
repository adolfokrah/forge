import { shell } from 'electron'
import { realpath } from 'fs/promises'
import { sep } from 'path'
import type { Project } from '@shared/models'
import { getDb } from '../../lib/db'
import { emit } from '../../lib/events'
import { cancelMessage, isBusy } from '../agents/runner'
import { deleteProjectChats } from '../chats/store'
import { stopPreview } from '../preview/dev-server'
import { projectsDir } from './paths'
import { getProject, removeProject, updateProject } from './store'
import { unwatchProject } from '../files/files'
import { closeProjectTerminals } from '../terminal/sessions'

// Rename, remove and trash projects. Removing only takes a project off Forge's
// list; moving to the Trash is limited to folders Forge created, and can be
// undone from the macOS Trash.

export async function renameProject(id: string, name: string): Promise<Project> {
  const clean = name.replace(/\s+/g, ' ').trim()
  if (!clean) throw new Error('Give the project a name.')
  return updateProject(id, { name: clean.slice(0, 80) })
}

/** True when the folder sits inside ~/Forge/projects (Forge made it). */
export async function isForgeFolder(path: string): Promise<boolean> {
  const [root, dir] = await Promise.all([realpath(projectsDir()), realpath(path).catch(() => path)])
  return dir.startsWith(root + sep)
}

async function forget(id: string): Promise<Project> {
  if (isBusy(id)) cancelMessage(id)
  stopPreview(id)
  closeProjectTerminals(id)
  unwatchProject(id)
  const project = await removeProject(id)
  deleteProjectChats(id)
  const db = getDb()
  for (const key of ['connectors', 'permissions', 'github:auto', 'github:mode'])
    db.prepare('DELETE FROM kv WHERE key = ?').run(`${key}:${id}`)
  return project
}

export async function removeFromForge(id: string): Promise<void> {
  await forget(id)
  emit('projects:changed', null)
}

export async function moveToTrash(id: string): Promise<void> {
  const { path } = await getProject(id)
  if (!(await isForgeFolder(path)))
    throw new Error(
      'This folder was opened from elsewhere on your Mac. Remove it from Forge instead.'
    )
  await forget(id)
  await shell.trashItem(path)
  emit('projects:changed', null)
}
