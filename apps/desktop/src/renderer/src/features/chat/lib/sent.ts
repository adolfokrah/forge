import type { SentAttachment } from '@renderer/lib/chat-messages'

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

/** A chip's words: the file's name, or the site without "https://www.". */
export function chipLabel(a: SentAttachment): string {
  return a.kind === 'file' ? a.name : a.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}
