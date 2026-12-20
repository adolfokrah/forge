import type { SentAttachment } from '@renderer/lib/chat-messages'
import type { IconName } from '@renderer/lib/icons'
import { fileIcon, fileKind } from '@renderer/features/attachments/lib/drafts'

/** How many pictures show above a sent message before a "+N" tile. */
export const SHOWN_IMAGES = 3

/** A sent message's attachments as the design lays them out: pictures, then chips. */
export function splitSent(attachments: SentAttachment[]): {
  images: { name: string; preview: string }[]
  more: number
  chips: SentAttachment[]
} {
  const all = attachments.flatMap((a) =>
    a.kind === 'file' && a.preview ? [{ name: a.name, preview: a.preview }] : []
  )
  return {
    images: all.slice(0, SHOWN_IMAGES),
    more: Math.max(0, all.length - SHOWN_IMAGES),
    chips: attachments.filter((a) => !(a.kind === 'file' && a.preview))
  }
}

/** A chip's icon: a frame, a picked element, a marked-up preview, a Motion layer, a file's type, or the web. */
export function chipIcon(a: SentAttachment): IconName {
  if (a.kind === 'link') return 'globe'
  if (a.kind === 'pick')
    return a.from === 'frame'
      ? 'layout'
      : a.from === 'motion'
        ? 'film'
        : a.from === 'drawing'
          ? 'edit'
          : 'inspect'
  return fileIcon(a.name)
}

/** A chip's words: the file's name, or the site without "https://www.". */
export function chipLabel(a: SentAttachment): string {
  if (a.kind === 'pick') return a.name
  return a.kind === 'file' ? a.name : a.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

/** A chip's small line under its name, as on the composer's chips: "From Design", "PDF", "Website". */
export function chipMeta(a: SentAttachment): string {
  if (a.kind === 'pick') return a.meta
  return a.kind === 'file' ? fileKind(a.name, '') : 'Website'
}
