import { create } from 'zustand'
import type { AttachmentMime, PickedElement } from '@shared/models'
import { MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from '@shared/constants'
import { figmaPathFor } from '@renderer/queries/attachments'
import type { Draft } from './types'
import { isFigma, normalizeUrl } from './lib/drafts'
import { thumbnail } from './thumbnail'

/* ---------- drafts store: one list per message box ("home" or a project id) ---------- */

interface DraftsState {
  drafts: Record<string, Draft[]>
  errors: Record<string, string | null>
  /** A .fig file waiting for its screens to be picked, per message box. */
  figma: Record<string, string | null>
}

/** Attachment drafts, errors and the open Figma file for every message box. */
export const useDrafts = create<DraftsState>(() => ({ drafts: {}, errors: {}, figma: {} }))

/** Opens the screen picker for a .fig file in this message box. */
export function openFigma(scope: string, path: string | null): void {
  useDrafts.setState((s) => ({ figma: { ...s.figma, [scope]: path } }))
}

/** Adds the picked screens of a .fig file. */
export function addFigma(
  scope: string,
  draft: Omit<Extract<Draft, { kind: 'figma' }>, 'id' | 'kind'>
): void {
  setError(scope, null)
  push(scope, [{ id: crypto.randomUUID(), kind: 'figma', ...draft }])
}

function setError(scope: string, error: string | null): void {
  useDrafts.setState((s) => ({ errors: { ...s.errors, [scope]: error } }))
}

/** Adds drafts if there is room. Returns false (and sets the error) when full. */
function push(scope: string, items: Draft[]): boolean {
  const current = useDrafts.getState().drafts[scope] ?? []
  if (current.length + items.length > MAX_ATTACHMENTS) {
    setError(scope, `You can attach up to ${MAX_ATTACHMENTS} things per message.`)
    return false
  }
  useDrafts.setState((s) => ({ drafts: { ...s.drafts, [scope]: [...current, ...items] } }))
  return true
}

/** Adds files of any kind; a .fig file opens the screen picker instead. */
export async function addFiles(scope: string, files: FileList | File[]): Promise<void> {
  setError(scope, null)
  const next: Draft[] = []
  for (const f of Array.from(files)) {
    // A Figma file opens the screen picker; it is read from disk, not uploaded.
    if (/\.fig$/i.test(f.name)) {
      const path = figmaPathFor(f)
      if (path) openFigma(scope, path)
      continue
    }
    if (f.size > MAX_ATTACHMENT_BYTES) {
      setError(scope, `${f.name} is over 10 MB.`)
      continue
    }
    next.push({
      id: crypto.randomUUID(),
      kind: 'file',
      name: f.name,
      // The browser leaves the type empty for files it doesn't know.
      mime: (f.type as AttachmentMime) || 'application/octet-stream',
      data: new Uint8Array(await f.arrayBuffer()),
      preview: await thumbnail(f)
    })
  }
  if (next.length) push(scope, next)
}

/** Adds a website link. Returns false when it isn't a web address or there's no room. */
export function addLink(scope: string, raw: string): boolean {
  setError(scope, null)
  const url = normalizeUrl(raw)
  if (!url) {
    setError(scope, 'That does not look like a web address.')
    return false
  }
  return push(scope, [{ id: crypto.randomUUID(), kind: 'link', url, figma: isFigma(url) }])
}

/** Adds an element picked in the preview, with its picture. */
export async function addElement(scope: string, el: PickedElement): Promise<void> {
  setError(scope, null)
  const preview = await thumbnail(new Blob([el.image as BlobPart], { type: 'image/png' }))
  push(scope, [{ id: crypto.randomUUID(), kind: 'element', preview, ...el }])
}

/**
 * Mirrors what's selected in the Motion editor as chips (one per layer or scene): a new
 * selection replaces the Motion chips, and an empty one removes them. Other chips stay.
 */
export async function setMotionPicks(scope: string, els: PickedElement[]): Promise<void> {
  setError(scope, null)
  const items: Draft[] = await Promise.all(
    els.map(async (el) => ({
      id: crypto.randomUUID(),
      kind: 'element' as const,
      preview: el.image.byteLength
        ? await thumbnail(new Blob([el.image as BlobPart], { type: 'image/png' }))
        : null,
      ...el
    }))
  )
  const others = (useDrafts.getState().drafts[scope] ?? []).filter(
    (d) => !(d.kind === 'element' && d.motion)
  )
  useDrafts.setState((s) => ({ drafts: { ...s.drafts, [scope]: others } }))
  if (items.length) push(scope, items)
}

/** Adds a PNG (e.g. an annotated screenshot of the preview). */
export async function addImage(scope: string, name: string, png: Blob): Promise<void> {
  setError(scope, null)
  push(scope, [
    {
      id: crypto.randomUUID(),
      kind: 'file',
      name,
      mime: 'image/png',
      data: new Uint8Array(await png.arrayBuffer()),
      preview: await thumbnail(png)
    }
  ])
}
