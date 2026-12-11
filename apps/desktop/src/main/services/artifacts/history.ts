import {
  readProjectDir,
  readProjectFile,
  removeFromProject,
  writeProjectFile
} from '../files/safe-write'
import { FRAMES_DIR, HISTORY_DIR } from './paths'
import { currentVersion, isNewVersion } from './version-logic'

// Versions of each frame.

const KEEP_VERSIONS = 30
/** Folder + frame → the content last looked at (saves reading the versions again). */
const lastSaved = new Map<string, string>()

/** A frame's saved version files, oldest first. */
async function versionNames(dir: string, id: string): Promise<string[]> {
  return (await readProjectDir(dir, `${HISTORY_DIR}/${id}`).catch(() => []))
    .filter((e) => e.isFile() && /^\d+\.html$/.test(e.name))
    .map((e) => e.name)
    .sort()
}

/** A frame's saved versions with their content, oldest first. */
async function savedVersions(dir: string, id: string): Promise<{ at: number; html: string }[]> {
  const out: { at: number; html: string }[] = []
  for (const name of await versionNames(dir, id)) {
    const html = await readProjectFile(dir, `${HISTORY_DIR}/${id}/${name}`)
    if (html !== null) out.push({ at: Number(name.slice(0, -5)), html })
  }
  return out
}

/**
 * Keeps each new content of a frame as a version (.forge/artifacts/history/<id>/<time>.html),
 * the last 30, so a change the AI made can be undone. Content that is already a version (one
 * stepped back to) isn't kept again.
 */
export async function snapshot(dir: string, id: string, html: string): Promise<void> {
  const key = `${dir}\0${id}`
  if (lastSaved.get(key) === html) return
  const folder = `${HISTORY_DIR}/${id}`
  const saved = await savedVersions(dir, id)
  lastSaved.set(key, html)
  if (
    !isNewVersion(
      saved.map((v) => v.html),
      html
    )
  )
    return
  await writeProjectFile(dir, `${folder}/${Date.now()}.html`, html)
  for (const old of saved.slice(0, Math.max(0, saved.length + 1 - KEEP_VERSIONS)))
    await removeFromProject(dir, `${folder}/${old.at}.html`).catch(() => undefined)
}

/**
 * Keeps every frame's content as a version. Run when the AI's reply ends: while it works,
 * versions wait, so a change made in many steps becomes one version.
 */
export async function snapshotFrames(dir: string): Promise<void> {
  for (const e of await readProjectDir(dir, FRAMES_DIR).catch(() => [])) {
    if (!e.isFile() || !e.name.endsWith('.html')) continue
    const html = await readProjectFile(dir, `${FRAMES_DIR}/${e.name}`)
    if (html) await snapshot(dir, e.name.slice(0, -5), html)
  }
}

/** A frame's saved versions, newest first, and which one it shows now (null: none of them). */
export async function frameVersions(
  dir: string,
  id: string
): Promise<{ versions: { at: number }[]; current: number | null }> {
  const saved = await savedVersions(dir, id)
  const html = (await readProjectFile(dir, `${FRAMES_DIR}/${id}.html`)) ?? ''
  return {
    versions: saved.map((v) => ({ at: v.at })).sort((a, b) => b.at - a.at),
    current: currentVersion(saved, html)
  }
}

/** Puts a saved version back as the frame. */
export async function restoreVersion(dir: string, id: string, at: number): Promise<void> {
  const html = await readProjectFile(dir, `${HISTORY_DIR}/${id}/${at}.html`)
  if (html === null) throw new Error('That version is gone.')
  await writeProjectFile(dir, `${FRAMES_DIR}/${id}.html`, html)
}
