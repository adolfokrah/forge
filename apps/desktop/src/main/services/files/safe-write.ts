import {
  lstat,
  mkdir,
  readdir,
  readFile,
  realpath,
  rename,
  rm,
  unlink,
  writeFile
} from 'fs/promises'
import { randomUUID } from 'crypto'
import { isAbsolute, join, relative, sep } from 'path'

// Files Forge itself writes inside a project (.env.local, .gitignore, AGENTS.md,
// CLAUDE.md, skills, attachments, build output). A project can come from a cloned repo
// or an opened folder, which may hold links pointing elsewhere on the computer, so
// every part of the path under the project is checked and links are refused: Forge
// never writes, deletes or reads its own files through a link.

export class ProjectLinkError extends Error {
  constructor(rel: string) {
    super(`${rel} is a link to somewhere else, so Forge won't use it. Replace it with a real file.`)
  }
}

function parts(rel: string): string[] {
  const list = rel.split(/[\\/]+/).filter(Boolean)
  if (isAbsolute(rel) || list.some((p) => p === '..' || p === '.'))
    throw new Error(`${rel} is outside the project.`)
  return list
}

/**
 * The real path of `rel` inside the project, after checking that no existing part of
 * it is a link and that it stays inside the project. Missing parts are fine.
 */
export async function projectPath(root: string, rel: string): Promise<string> {
  const base = await realpath(root)
  let cur = base
  for (const part of parts(rel)) {
    cur = join(cur, part)
    const st = await lstat(cur).catch(() => null)
    if (!st) break
    if (st.isSymbolicLink()) throw new ProjectLinkError(rel)
  }
  const full = join(base, ...parts(rel))
  const r = relative(base, full)
  if (r === '..' || r.startsWith(`..${sep}`) || isAbsolute(r))
    throw new Error(`${rel} is outside the project.`)
  return full
}

/** Creates folder `rel` in the project one level at a time, refusing links. */
export async function mkdirInProject(root: string, rel: string): Promise<string> {
  const base = await realpath(root)
  let cur = base
  for (const part of parts(rel)) {
    cur = join(cur, part)
    const st = await lstat(cur).catch(() => null)
    if (st?.isSymbolicLink()) throw new ProjectLinkError(rel)
    if (!st)
      await mkdir(cur).catch((e: NodeJS.ErrnoException) => {
        if (e.code !== 'EEXIST') throw e
      })
    else if (!st.isDirectory()) throw new Error(`${rel} isn't a folder.`)
  }
  // Something may have swapped a part for a link in the meantime.
  return projectPath(root, rel)
}

/**
 * Writes a project file without following links: a new temporary file is created next
 * to it and renamed over it, which replaces whatever was there (never writes through it).
 */
export async function writeProjectFile(
  root: string,
  rel: string,
  data: string | Uint8Array,
  opts: { mode?: number } = {}
): Promise<void> {
  const list = parts(rel)
  const folder = list.slice(0, -1).join('/')
  const dir = folder ? await mkdirInProject(root, folder) : await realpath(root)
  const target = await projectPath(root, rel)
  const tmp = join(dir, `.forge-tmp-${randomUUID()}`)
  await writeFile(tmp, data, { mode: opts.mode, flag: 'wx' })
  try {
    await rename(tmp, target)
  } catch (e) {
    await unlink(tmp).catch(() => null)
    throw e
  }
}

/** A project file's text, or null when it's missing or a link (never read through one). */
export async function readProjectFile(root: string, rel: string): Promise<string | null> {
  try {
    return await readFile(await projectPath(root, rel), 'utf-8')
  } catch {
    return null
  }
}

/** A project folder's entries, or none when it's missing or a link. */
export async function readProjectDir(root: string, rel: string): Promise<import('fs').Dirent[]> {
  try {
    return await readdir(await projectPath(root, rel), { withFileTypes: true })
  } catch {
    return []
  }
}

/** Deletes a file or folder in the project, refusing links along the way. */
export async function removeFromProject(root: string, rel: string): Promise<void> {
  await rm(await projectPath(root, rel), { recursive: true, force: true })
}
