import { stat } from 'fs/promises'
import { join } from 'path'
import { shell } from 'electron'
import type { MotionVideo } from '@shared/models'
import {
  mkdirInProject,
  projectPath,
  readProjectDir,
  readProjectFile,
  writeProjectFile
} from '../files/safe-write'
import { ensureIgnored } from '../projects/gitignore'
import { MOTION_DIR } from './paths'
import { scaffoldFiles } from './scaffold'
import { cleanVideoName, nameFromId, uniqueVideoId, VIDEO_ID, videoSlug } from './video-names'

// A project's videos: one folder each in .forge/motion, holding its compositions, assets,
// renders and Forge's meta.json (its name).

/** Big or rebuildable files git doesn't need to keep. */
const IGNORED = ['.forge/motion/*/renders/', '.forge/motion/*/.hyperframes/']

async function readName(root: string, id: string): Promise<string> {
  const text = await readProjectFile(root, join(MOTION_DIR, id, 'meta.json'))
  try {
    const name = (JSON.parse(text ?? '') as { name?: unknown }).name
    if (typeof name === 'string' && name.trim()) return name
  } catch {
    // No meta.json yet (the AI made the folder itself): the folder name stands in.
  }
  return nameFromId(id)
}

async function renders(root: string, id: string): Promise<string[]> {
  const rel = join(MOTION_DIR, id, 'renders')
  const files = (await readProjectDir(root, rel)).filter(
    (e) => e.isFile() && /\.(mp4|webm|mov|gif)$/i.test(e.name)
  )
  const dated = await Promise.all(
    files.map(async (f) => ({
      path: join(rel, f.name),
      at: (await stat(join(root, rel, f.name)).catch(() => null))?.mtimeMs ?? 0
    }))
  )
  return dated.sort((a, b) => b.at - a.at).map((f) => f.path)
}

/** The project's videos, most recently changed first. A folder is a video once it has index.html. */
export async function listVideos(root: string): Promise<MotionVideo[]> {
  const dirs = (await readProjectDir(root, MOTION_DIR)).filter(
    (e) => e.isDirectory() && VIDEO_ID.test(e.name)
  )
  const videos = await Promise.all(
    dirs.map(async (d): Promise<MotionVideo | null> => {
      const index = await stat(join(root, MOTION_DIR, d.name, 'index.html')).catch(() => null)
      if (!index) return null
      return {
        id: d.name,
        name: await readName(root, d.name),
        updatedAt: index.mtime.toISOString(),
        renders: await renders(root, d.name)
      }
    })
  )
  return videos
    .filter((v): v is MotionVideo => !!v)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** Starts a new, empty video and returns its folder name. */
export async function createVideo(root: string, name: string): Promise<string> {
  const clean = cleanVideoName(name) || 'Untitled video'
  const taken = (await readProjectDir(root, MOTION_DIR)).map((e) => e.name)
  const id = uniqueVideoId(videoSlug(clean), taken)
  await mkdirInProject(root, join(MOTION_DIR, id))
  for (const [file, text] of Object.entries(scaffoldFiles(clean)))
    await writeProjectFile(root, join(MOTION_DIR, id, file), text)
  for (const entry of IGNORED) await ensureIgnored(root, entry)
  return id
}

/** Gives a video a new name (its folder stays, so links and chats keep working). */
export async function renameVideo(root: string, id: string, name: string): Promise<void> {
  const clean = cleanVideoName(name)
  if (!clean) throw new Error('Give the video a name.')
  const rel = join(MOTION_DIR, id, 'meta.json')
  const current = await readProjectFile(root, rel)
  let meta: Record<string, unknown> = {}
  try {
    meta = JSON.parse(current ?? '{}') as Record<string, unknown>
  } catch {
    // A broken meta.json is replaced.
  }
  await writeProjectFile(root, rel, JSON.stringify({ ...meta, name: clean }, null, 2) + '\n')
}

/** Moves a video's folder to the Trash, so it can still be brought back. */
export async function deleteVideo(root: string, id: string): Promise<void> {
  await shell.trashItem(await projectPath(root, join(MOTION_DIR, id)))
}

/** A rendered file's full path, for showing it in Finder or Explorer. */
export async function renderPath(root: string, id: string, file: string): Promise<string> {
  return projectPath(root, join(MOTION_DIR, id, 'renders', file))
}
