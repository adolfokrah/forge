/** A reply's pieces: text, a connector card, a page preview card or a video card. */
export type ReplySegment =
  { text: string } | { connector: string } | { preview: string } | { video: string }

/** Splits an AI reply around [connect:<id>], [preview:/path] and [video:<folder>] lines. */
export function splitConnectorMarkers(text: string): ReplySegment[] {
  const out: ReplySegment[] = []
  let buf: string[] = []
  const flush = (): void => {
    if (buf.join('\n').trim()) out.push({ text: buf.join('\n') })
    buf = []
  }
  for (const line of text.split('\n')) {
    const m = line.trim().match(/^\[connect:([a-z][a-z0-9-]{0,40})\]$/)
    // [preview:/menu]: where the change can be seen, shown as a card that opens it.
    const p = line.trim().match(/^\[preview:(\/[\w\-./~%?=&#]{0,200})\]$/)
    // [video:launch-film]: a video made while the person was elsewhere, as a card that opens it.
    const v = line.trim().match(/^\[video:([a-z0-9][a-z0-9-]{0,63})\]$/)
    if (v) {
      flush()
      out.push({ video: v[1] })
    } else if (m) {
      flush()
      out.push({ connector: m[1] })
    } else if (p) {
      flush()
      out.push({ preview: p[1] })
    } else buf.push(line)
  }
  if (buf.join('\n').trim()) out.push({ text: buf.join('\n') })
  return out
}
