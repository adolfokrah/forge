import { create } from 'zustand'
import type { AttachmentInput, AttachmentMime, PickedElement } from '@shared/models'
import { ATTACHMENT_TYPES, MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS } from '@shared/constants'
import type { SentAttachment } from '@renderer/stores/chat'

export type Draft =
  | {
      id: string
      kind: 'file'
      name: string
      mime: AttachmentMime
      data: Uint8Array
      preview: string | null
    }
  | { id: string; kind: 'link'; url: string; figma: boolean }
  | ({ id: string; kind: 'element'; preview: string | null } & PickedElement)
  | {
      id: string
      kind: 'figma'
      path: string
      name: string
      screens: { id: string; name: string }[]
      preview: string | null
    }

const isFigma = (url: string): boolean => {
  try {
    return /(^|\.)figma\.com$/.test(new URL(url).hostname)
  } catch {
    return false
  }
}

export function normalizeUrl(raw: string): string | null {
  const t = raw.trim()
  if (!t) return null
  try {
    const u = new URL(/^https?:\/\//i.test(t) ? t : `https://${t}`)
    return u.hostname.includes('.') ? u.toString() : null
  } catch {
    return null
  }
}

/**
 * A small preview (at most 160px) saved with the chat so history shows it after
 * a restart. The full file is kept in the project's attachments folder.
 */
export async function thumbnail(blob: Blob): Promise<string | null> {
  if (!blob.type.startsWith('image/')) return null
  try {
    const bitmap = await createImageBitmap(blob)
    const scale = Math.min(1, 160 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    return canvas.toDataURL('image/webp', 0.8)
  } catch {
    return null
  }
}

/* ---------- drafts store: one list per message box ("home" or a project id) ---------- */

interface DraftsState {
  drafts: Record<string, Draft[]>
  errors: Record<string, string | null>
  /** A .fig file waiting for its screens to be picked, per message box. */
  figma: Record<string, string | null>
}

export const useDrafts = create<DraftsState>(() => ({ drafts: {}, errors: {}, figma: {} }))

/** Opens the screen picker for a .fig file in this message box. */
export function openFigma(scope: string, path: string | null): void {
  useDrafts.setState((s) => ({ figma: { ...s.figma, [scope]: path } }))
}

export function addFigma(
  scope: string,
  draft: Omit<Extract<Draft, { kind: 'figma' }>, 'id' | 'kind'>
): void {
  setError(scope, null)
  push(scope, [{ id: crypto.randomUUID(), kind: 'figma', ...draft }])
}

const NO_DRAFTS: Draft[] = []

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

export async function addFiles(scope: string, files: FileList | File[]): Promise<void> {
  setError(scope, null)
  const next: Draft[] = []
  for (const f of Array.from(files)) {
    // A Figma file opens the screen picker; it is read from disk, not uploaded.
    if (/\.fig$/i.test(f.name)) {
      const path = window.forge.figma.pathFor(f)
      if (path) openFigma(scope, path)
      continue
    }
    if (!ATTACHMENT_TYPES.includes(f.type as AttachmentMime)) {
      setError(scope, `${f.name}: only images (PNG, JPG, WebP, GIF, SVG) and PDFs can be attached.`)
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
      mime: f.type as AttachmentMime,
      data: new Uint8Array(await f.arrayBuffer()),
      preview: await thumbnail(f)
    })
  }
  if (next.length) push(scope, next)
}

export function addLink(scope: string, raw: string): boolean {
  setError(scope, null)
  const url = normalizeUrl(raw)
  if (!url) {
    setError(scope, 'That does not look like a web address.')
    return false
  }
  return push(scope, [{ id: crypto.randomUUID(), kind: 'link', url, figma: isFigma(url) }])
}

export async function addElement(scope: string, el: PickedElement): Promise<void> {
  setError(scope, null)
  const preview = await thumbnail(new Blob([el.image as BlobPart], { type: 'image/png' }))
  push(scope, [{ id: crypto.randomUUID(), kind: 'element', preview, ...el }])
}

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

export function describeElement(d: { tag: string; text: string }): string {
  const text = d.text.trim().replace(/\s+/g, ' ')
  return text ? `${d.tag} “${text.slice(0, 32)}${text.length > 32 ? '…' : ''}”` : `<${d.tag}>`
}

/** Attachment drafts for one message box ("home" or a project id). */
export function useAttachments(scope: string): {
  drafts: Draft[]
  error: string | null
  addFiles: (files: FileList | File[]) => Promise<void>
  addLink: (raw: string) => boolean
  remove: (id: string) => void
  clear: () => void
  toInputs: () => AttachmentInput[]
} {
  const drafts = useDrafts((s) => s.drafts[scope] ?? NO_DRAFTS)
  const error = useDrafts((s) => s.errors[scope] ?? null)
  return {
    drafts,
    error,
    addFiles: (files) => addFiles(scope, files),
    addLink: (raw) => addLink(scope, raw),
    remove: (id) =>
      useDrafts.setState((s) => ({
        drafts: { ...s.drafts, [scope]: (s.drafts[scope] ?? []).filter((d) => d.id !== id) }
      })),
    clear: () =>
      useDrafts.setState((s) => ({
        drafts: { ...s.drafts, [scope]: [] },
        errors: { ...s.errors, [scope]: null }
      })),
    toInputs: () => toInputs(drafts)
  }
}

export function toInputs(drafts: Draft[]): AttachmentInput[] {
  return drafts.map((d): AttachmentInput => {
    if (d.kind === 'file') return { kind: 'file', name: d.name, mime: d.mime, data: d.data }
    if (d.kind === 'link') return { kind: 'link', url: d.url }
    if (d.kind === 'figma') return { kind: 'figma', path: d.path, name: d.name, screens: d.screens }
    return {
      kind: 'element',
      selector: d.selector,
      tag: d.tag,
      text: d.text,
      html: d.html,
      image: d.image,
      ...(d.frame ? { frame: d.frame } : {}),
      ...(d.brief ? { brief: d.brief } : {})
    }
  })
}

/** Paste and drag-and-drop support for a message box. */
export function dropHandlers(onFiles: (files: FileList) => void): {
  onPaste: React.ClipboardEventHandler
  onDragOver: React.DragEventHandler
  onDrop: React.DragEventHandler
} {
  return {
    onPaste: (e) => {
      if (e.clipboardData.files.length) {
        e.preventDefault()
        onFiles(e.clipboardData.files)
      }
    },
    onDragOver: (e) => {
      if (e.dataTransfer.types.includes('Files')) e.preventDefault()
    },
    onDrop: (e) => {
      if (e.dataTransfer.files.length) {
        e.preventDefault()
        onFiles(e.dataTransfer.files)
      }
    }
  }
}

/** What the sent message shows for each draft. */
export function toSent(drafts: Draft[]): SentAttachment[] {
  return drafts.map((d): SentAttachment => {
    if (d.kind === 'file') return { kind: 'file', name: d.name, preview: d.preview }
    if (d.kind === 'link') return { kind: 'link', url: d.url }
    if (d.kind === 'figma') return { kind: 'file', name: figmaLabel(d), preview: d.preview }
    return { kind: 'file', name: describeElement(d), preview: d.preview }
  })
}

export function figmaLabel(d: { name: string; screens: { name: string }[] }): string {
  return d.screens.length === 1
    ? `${d.name}: ${d.screens[0].name}`
    : `${d.name}: ${d.screens.length} screens`
}
