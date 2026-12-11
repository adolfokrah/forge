import type { ArtifactFrame, ArtifactSize } from '@shared/models'
import { PAGE_ONE } from './board-pages'
import type { BoardEntry } from './types'

// What a frame says about itself in its first line, and the frame the board shows from
// it. Pure: no files.

export const SIZES: Record<ArtifactSize, { w: number; h: number }> = {
  desktop: { w: 1280, h: 800 },
  tablet: { w: 768, h: 1024 },
  phone: { w: 390, h: 800 },
  section: { w: 1280, h: 560 }
}

/** A frame file name: lower-case letters, digits and dashes. */
export const FRAME_ID = /^[a-z0-9][a-z0-9-]{0,80}$/

/** What the AI says about a frame in its first lines: <!-- frame name="…" size="…" group="…" -->. */
export function frameMeta(html: string): {
  name?: string
  size?: ArtifactSize
  group?: string
  height?: number
  page?: string
} {
  const m = /<!--\s*frame\b([\s\S]*?)-->/i.exec(html.slice(0, 4000))
  if (!m) return {}
  const attrs = Object.fromEntries(
    [...m[1].matchAll(/([a-z]+)\s*=\s*"([^"]*)"/gi)].map((a) => [a[1].toLowerCase(), a[2].trim()])
  )
  const size = ['desktop', 'tablet', 'phone', 'section'].includes(attrs.size)
    ? (attrs.size as ArtifactSize)
    : undefined
  const height = Number(attrs.height)
  return {
    name: attrs.name?.slice(0, 80) || undefined,
    size,
    group: attrs.group?.slice(0, 80) || undefined,
    page: attrs.page?.slice(0, 60) || undefined,
    height: Number.isFinite(height) && height >= 200 && height <= 6000 ? height : undefined
  }
}

const title = (id: string): string => id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase())

export function toFrame(
  id: string,
  meta: ReturnType<typeof frameMeta>,
  at: BoardEntry,
  version: number,
  firstPage = PAGE_ONE.id
): ArtifactFrame {
  const size = meta.size ?? 'desktop'
  return {
    id,
    page: at.page ?? firstPage,
    name: meta.name ?? title(id),
    size,
    group: meta.group ?? 'Ideas',
    x: at.x,
    y: at.y,
    w: at.w ?? SIZES[size].w,
    h: at.h ?? meta.height ?? SIZES[size].h,
    ...(at.fixed ? { fixed: true } : {}),
    notes: at.notes ?? [],
    build: at.build ?? null,
    version
  }
}
