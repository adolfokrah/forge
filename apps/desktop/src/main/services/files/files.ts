import { readdir, readFile, realpath, stat } from 'fs/promises'
import { watch, type FSWatcher } from 'fs'
import { join, relative, resolve, sep } from 'path'
import type { FileNode } from '@shared/models'
import { emit } from '../../lib/events'

// Read-only file access for the Code tab (it never writes). Every path is checked to stay inside the project,
// including through symlinks.

const HIDDEN = new Set(['node_modules', '.git', '.forge', 'dist', '.DS_Store', '.vite'])
const MAX_FILE_BYTES = 1024 * 1024
const MAX_NODES = 5000

/** Resolves a project-relative path and refuses anything outside the project. */
export async function insideProject(projectDir: string, rel: string): Promise<string> {
  if (!rel || rel.includes('\0')) throw new Error('Invalid file path.')
  const root = await realpath(projectDir)
  const target = resolve(root, rel)
  if (target !== root && !target.startsWith(root + sep))
    throw new Error('That file is outside the project.')
  // If the file exists, follow symlinks and check again.
  const real = await realpath(target).catch(() => target)
  if (real !== root && !real.startsWith(root + sep))
    throw new Error('That file is outside the project.')
  if (
    relative(root, real)
      .split(sep)
      .some((part) => HIDDEN.has(part))
  )
    throw new Error('That file is managed by Forge.')
  return real
}

export async function fileTree(projectDir: string): Promise<FileNode[]> {
  let count = 0
  const walk = async (dir: string, rel: string): Promise<FileNode[]> => {
    const entries = await readdir(dir, { withFileTypes: true })
    const nodes: FileNode[] = []
    for (const e of entries) {
      if (HIDDEN.has(e.name) || ++count > MAX_NODES) continue
      const path = rel ? `${rel}/${e.name}` : e.name
      if (e.isDirectory())
        nodes.push({
          name: e.name,
          path,
          kind: 'dir',
          children: await walk(join(dir, e.name), path)
        })
      else if (e.isFile()) nodes.push({ name: e.name, path, kind: 'file' })
    }
    // Folders first, then files, each alphabetical, like VS Code.
    return nodes.sort((a, b) =>
      a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === 'dir' ? -1 : 1
    )
  }
  return walk(projectDir, '')
}

export async function readProjectFile(projectDir: string, rel: string): Promise<string> {
  const path = await insideProject(projectDir, rel)
  const info = await stat(path)
  if (info.size > MAX_FILE_BYTES) throw new Error('This file is too big to show.')
  const buf = await readFile(path)
  if (buf.includes(0)) throw new Error('This file is not text, so it cannot be shown here.')
  return buf.toString('utf-8')
}

/* ---------- change notifications for the open project ---------- */

const watchers = new Map<string, FSWatcher>()

/** Tells the UI when files change (agent edits, saves, anything), batched every 200ms. */
export function watchProject(projectId: string, projectDir: string): void {
  if (watchers.has(projectId)) return
  let pending = new Set<string>()
  let timer: NodeJS.Timeout | null = null
  try {
    const w = watch(projectDir, { recursive: true }, (_event, file) => {
      if (!file) return
      const rel = String(file).split(sep).join('/')
      if (rel.split('/').some((p) => HIDDEN.has(p))) return
      pending.add(rel)
      timer ??= setTimeout(() => {
        emit('files:changed', { projectId, paths: [...pending] })
        pending = new Set()
        timer = null
      }, 200)
    })
    w.on('error', () => unwatchProject(projectId))
    watchers.set(projectId, w)
  } catch {
    // Watching is a nicety; the Code tab still refreshes when the agent finishes.
  }
}

export function unwatchProject(projectId: string): void {
  watchers.get(projectId)?.close()
  watchers.delete(projectId)
}

export function unwatchAll(): void {
  for (const id of [...watchers.keys()]) unwatchProject(id)
}
