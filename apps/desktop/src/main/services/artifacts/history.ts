import {
  readProjectDir,
  readProjectFile,
  removeFromProject,
  writeProjectFile
} from '../files/safe-write'
import { FRAMES_DIR, HISTORY_DIR } from './paths'

// Versions of each frame.

const KEEP_VERSIONS = 30
/** Folder + frame → the content last saved as a version (saves reading it back). */
const lastSaved = new Map<string, string>()

/**
 * Keeps each new content of a frame as a version (.forge/artifacts/history/<id>/<time>.html),
 * the last 30, so a change the AI made can be undone.
 */
export async function snapshot(dir: string, id: string, html: string): Promise<void> {
  const key = `${dir}\0${id}`
  if (lastSaved.get(key) === html) return
  const folder = `${HISTORY_DIR}/${id}`
  const names = (await readProjectDir(dir, folder).catch(() => []))
    .filter((e) => e.isFile() && /^\d+\.html$/.test(e.name))
    .map((e) => e.name)
    .sort()
  const latest = names.length
    ? await readProjectFile(dir, `${folder}/${names[names.length - 1]}`)
    : null
  lastSaved.set(key, html)
  if (latest === html) return
  await writeProjectFile(dir, `${folder}/${Date.now()}.html`, html)
  for (const old of names.slice(0, Math.max(0, names.length + 1 - KEEP_VERSIONS)))
    await removeFromProject(dir, `${folder}/${old}`).catch(() => undefined)
}

/** A frame's saved versions, newest first (the first is what it shows now). */
export async function frameVersions(dir: string, id: string): Promise<{ at: number }[]> {
  return (await readProjectDir(dir, `${HISTORY_DIR}/${id}`).catch(() => []))
    .filter((e) => e.isFile() && /^\d+\.html$/.test(e.name))
    .map((e) => ({ at: Number(e.name.slice(0, -5)) }))
    .sort((a, b) => b.at - a.at)
}

/** Puts a saved version back as the frame (which becomes the newest version). */
export async function restoreVersion(dir: string, id: string, at: number): Promise<void> {
  const html = await readProjectFile(dir, `${HISTORY_DIR}/${id}/${at}.html`)
  if (html === null) throw new Error('That version is gone.')
  await writeProjectFile(dir, `${FRAMES_DIR}/${id}.html`, html)
}
