import type { AttachmentInput } from '@shared/models'
import { MAX_ATTACHMENTS } from '@shared/constants'
import type { SentAttachment } from '@renderer/stores/chat'
import type { Draft } from '../types'
import type { IconName } from '@renderer/lib/icons'

/** Whether a web address is on figma.com. */
export const isFigma = (url: string): boolean => {
  try {
    return /(^|\.)figma\.com$/.test(new URL(url).hostname)
  } catch {
    return false
  }
}

/** A typed web address made whole ("example.com" → "https://example.com/"), or null. */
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

/** The name of the marked-up screenshot the preview's drawing tool attaches. */
export const MARKED_UP_NAME = 'Marked-up preview.png'

/** A picked page element in a few words: its tag and the start of its text. */
export function describeElement(d: { tag: string; text: string }): string {
  const text = d.text.trim().replace(/\s+/g, ' ')
  return text ? `${d.tag} “${text.slice(0, 32)}${text.length > 32 ? '…' : ''}”` : `<${d.tag}>`
}

/** The name of a picked frame, Design element or Motion layer, for its tag. */
export function pickName(d: { tag: string; text: string; html: string; motion?: unknown }): string {
  if (d.motion) return d.html
  // A whole frame from Design: its name (or names), not the element words.
  if (d.tag === 'frame' && d.text.trim()) return d.text.trim()
  return describeElement(d)
}

/** A Figma attachment's name: the file and its one screen, or how many screens. */
export function figmaLabel(d: { name: string; screens: { name: string }[] }): string {
  return d.screens.length === 1
    ? `${d.name}: ${d.screens[0].name}`
    : `${d.name}: ${d.screens.length} screens`
}

/** The icon for a file that has no picture of its own, by its extension. */
export function fileIcon(name: string): IconName {
  const ext = name.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? ''
  if (ext === 'pdf') return 'file-pdf'
  if (/^(zip|gz|tgz|tar|7z|rar)$/.test(ext)) return 'file-zip'
  if (/^(mp4|mov|webm|mp3|wav|m4a|ogg|png|jpe?g|webp|gif|svg)$/.test(ext)) return 'file-media'
  if (/^(txt|md|rtf|docx?|odt|csv|tsv|xlsx?|pptx?|pages|numbers|key)$/.test(ext)) return 'file-text'
  if (
    /^(json|ya?ml|toml|xml|html?|css|scss|[cm]?[jt]sx?|py|rb|go|rs|java|kt|swift|php|sh|sql|env)$/.test(
      ext
    )
  )
    return 'file-code'
  return 'file'
}

/** The name on a draft's chip. */
export function draftLabel(d: Draft): string {
  return d.kind === 'file'
    ? d.name
    : d.kind === 'link'
      ? d.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
      : d.kind === 'figma'
        ? figmaLabel(d)
        : pickName(d)
}

/** What gets sent to main for each draft. */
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
      ...(d.comment ? { comment: d.comment } : {}),
      ...(d.frame ? { frame: d.frame } : {}),
      ...(d.brief ? { brief: d.brief } : {}),
      ...(d.motion ? { motion: d.motion } : {})
    }
  })
}

/** What the sent message shows for each draft. */
export function toSent(drafts: Draft[]): SentAttachment[] {
  return drafts.map((d): SentAttachment => {
    if (d.kind === 'link') return { kind: 'link', url: d.url }
    if (d.kind === 'figma') return { kind: 'file', name: figmaLabel(d), preview: d.preview }
    // A marked-up preview and a pick in Design, Motion or the preview show as chips with their picture.
    if (d.kind === 'file' && d.name === MARKED_UP_NAME)
      return {
        kind: 'pick',
        name: 'Marked-up preview',
        meta: 'From the preview',
        preview: d.preview,
        from: 'drawing'
      }
    if (d.kind === 'file') return { kind: 'file', name: d.name, preview: d.preview }
    return {
      kind: 'pick',
      name: pickName(d),
      meta: draftMeta(d),
      preview: d.preview ?? null,
      from: d.motion ? 'motion' : d.frame && d.tag === 'frame' ? 'frame' : 'element'
    }
  })
}

/** "640 KB", "1.2 MB". */
export function fileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** What kind of file it is, in a word, by its type or extension. */
export function fileKind(name: string, mime: string): string {
  if (mime.startsWith('image/')) return 'Image'
  if (mime.startsWith('video/')) return 'Video'
  if (mime.startsWith('audio/')) return 'Sound'
  const icon = fileIcon(name)
  if (icon === 'file-pdf') return 'PDF'
  if (icon === 'file-zip') return 'Archive'
  if (icon === 'file-text') return 'Document'
  if (icon === 'file-code') return 'Code'
  return 'File'
}

/** The small line under a draft's name: "Image · 640 KB", "Website", "Figma · 2 screens". */
export function draftMeta(d: Draft): string {
  if (d.kind === 'file') return `${fileKind(d.name, d.mime)} · ${fileSize(d.data.byteLength)}`
  if (d.kind === 'link') return d.figma ? 'Figma link' : 'Website'
  if (d.kind === 'figma')
    return `Figma · ${d.screens.length} ${d.screens.length === 1 ? 'screen' : 'screens'}`
  if (d.motion) return `From Motion · at ${d.motion.time.toFixed(1)}s`
  return d.frame ? 'From Design' : 'From the preview'
}

/** The line under a message's text while it has drafts: "7 of 10 attachments". */
export const attachmentCount = (n: number): string => `${n} of ${MAX_ATTACHMENTS} attachments`
