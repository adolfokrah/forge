// A checkout's payment page shown in the preview: payment sites tell browsers never to
// show them inside a frame (X-Frame-Options, CSP frame-ancestors). Inside Forge's own
// preview that's what the person wants, so those two rules are dropped there only.

type Headers = Record<string, string[]>

/** The response headers without the "don't show me in a frame" rules; the rest kept. */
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
        .filter((v) => v.replace(/;/g, '').trim())
      if (kept.length) out[name] = kept
      continue
    }
    out[name] = values
  }
  return out
}
