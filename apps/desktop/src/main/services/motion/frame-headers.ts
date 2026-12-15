// The editor's server tells browsers not to show its page inside another page. Forge shows
// it inside the Motion tab, so for Forge's own running editors (127.0.0.1, their ports only)
// those two rules are taken off the response; nothing else changes.

type Headers = Record<string, string[]>

/** The response headers without X-Frame-Options and the CSP's frame-ancestors rule. */
export function withoutFrameBlock(headers: Headers): Headers {
  const out: Headers = {}
  for (const [name, values] of Object.entries(headers)) {
    const key = name.toLowerCase()
    if (key === 'x-frame-options') continue
    if (key === 'content-security-policy') {
      const kept = values
        .map((v) =>
          v
            .split(';')
            .filter((d) => !/^\s*frame-ancestors\b/i.test(d))
            .join(';')
            .trim()
        )
        .filter(Boolean)
      if (kept.length) out[name] = kept
      continue
    }
    out[name] = values
  }
  return out
}

/** Whether a URL is one of Forge's running editors (127.0.0.1 on one of the given ports). */
export function isEditorUrl(url: string, ports: Iterable<number>): boolean {
  try {
    const u = new URL(url)
    return u.hostname === '127.0.0.1' && [...ports].includes(Number(u.port))
  } catch {
    return false
  }
}
