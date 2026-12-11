import { isAbsolute, join, relative } from 'path'
import { emit } from '../../lib/events'

// Frames the AI is writing right now.

interface Live {
  html: string
  done: boolean
  edit: boolean
}
/** Project id → frame id → what's been written so far. */
export const drafts = new Map<string, Map<string, Live>>()
const sent = new Map<string, number>()

/**
 * A file the AI is writing (from Claude's stream, see write-tap.ts). Frames in
 * .forge/artifacts/frames join the board once their first line is in and show what
 * has arrived (artifacts:draft); edits to a frame show as "Updating".
 */
export function artifactDraft(
  projectId: string,
  dir: string,
  d: { path: string; content: string; done: boolean; edit?: boolean }
): void {
  const rel = relative(dir, isAbsolute(d.path) ? d.path : join(dir, d.path)).replace(/\\/g, '/')
  const m = /^\.forge\/artifacts\/frames\/([a-z0-9][a-z0-9-]{0,80})\.html$/.exec(rel)
  if (!m) return
  const id = m[1]
  const list = drafts.get(projectId) ?? new Map<string, Live>()
  drafts.set(projectId, list)
  const before = list.get(id)
  list.set(id, { html: d.content, done: d.done, edit: !!d.edit })
  const listed = (x: Live | undefined): boolean => !!x && (x.edit || x.html.includes('-->'))
  // Joins (or leaves) the board: the board lists again.
  if (listed(list.get(id)) !== listed(before) || d.done) emit('artifacts:changed', { projectId })
  if (d.edit) {
    if (d.done)
      setTimeout(() => {
        list.delete(id)
        emit('artifacts:changed', { projectId })
      }, 1500)
    return
  }
  // What has arrived, a few times a second (and always the last of it).
  const key = `${projectId}/${id}`
  const now = Date.now()
  if (!d.done && now - (sent.get(key) ?? 0) < 120) return
  sent.set(key, now)
  emit('artifacts:draft', { projectId, id, html: d.content })
  // A write that never became a file (the tool failed) leaves the board after a while.
  if (d.done)
    setTimeout(() => {
      if (list.get(id)?.done) {
        list.delete(id)
        emit('artifacts:changed', { projectId })
      }
    }, 20_000)
}

/** What a frame being written has so far (the live view asks when it opens). */
export function draftHtml(projectId: string, id: string): string | null {
  return drafts.get(projectId)?.get(id)?.html ?? null
}
