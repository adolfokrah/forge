// A reply's [preview:/path] cards: the first shows large, the rest two to a row.

import type { ReplySegment } from '@renderer/features/connectors/lib/chat-markers'

type Grouped = { text: string } | { connector: string } | { video: string } | { previews: string[] }

/** A reply's pieces with each run of preview cards gathered into one group. */
export function groupPreviews(segments: ReplySegment[]): Grouped[] {
  const out: Grouped[] = []
  for (const seg of segments) {
    const last = out[out.length - 1]
    if ('preview' in seg) {
      if (last && 'previews' in last) last.previews.push(seg.preview)
      else out.push({ previews: [seg.preview] })
    } else out.push(seg)
  }
  return out
}

/** The #section a preview path points at ("download" for "/#download"), or null. */
export function sectionOf(path: string): string | null {
  const hash = path.split('#')[1]
  return hash ? decodeURIComponent(hash) : null
}
