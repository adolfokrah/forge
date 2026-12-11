/** Splits an AI reply around [connect:<id>] and [preview:/path] lines. */
export function splitConnectorMarkers(
  text: string
): ({ text: string } | { connector: string } | { preview: string })[] {
  const out: ({ text: string } | { connector: string } | { preview: string })[] = []
  let buf: string[] = []
  const flush = (): void => {
    if (buf.join('\n').trim()) out.push({ text: buf.join('\n') })
    buf = []
  }
  for (const line of text.split('\n')) {
    const m = line.trim().match(/^\[connect:([a-z][a-z0-9-]{0,40})\]$/)
    // [preview:/menu]: where the change can be seen, shown as a card that opens it.
    const p = line.trim().match(/^\[preview:(\/[\w\-./~%?=&#]{0,200})\]$/)
    if (m) {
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
