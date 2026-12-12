// After a publish, Forge asks the live site for its home page. A site can go live and
// still answer every request with an error (its server code throws, a binding is
// missing), and nobody should learn that from a visitor.

/** Waits between tries; a new site can take a moment to answer. */
const pause = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms))

/** What's wrong when the site answers `status` with `body`, or null when it's fine. */
export function liveProblem(status: number, body: string): string | null {
  // Only the server failing counts: 404s and redirects are the site's own business, and
  // a site that can't be reached at all is a network matter, not a broken publish.
  if (status < 500) return null
  const cloudflare = /Error (1\d{3})/.exec(body)?.[1]
  const threw = /Worker threw exception/i.test(body)
  const detail = threw
    ? 'its server code threw an error'
    : cloudflare
      ? `Cloudflare error ${cloudflare}`
      : 'a server error'
  return `Your site is live, but it answers with an error (HTTP ${status}: ${detail}). Visitors see an error page instead of the site.`
}

/**
 * Asks the site for its home page, trying a few times; the problem to show, or null
 * when the site answers (or can't be reached yet).
 */
export async function checkLive(
  url: string,
  fetchImpl: typeof fetch = fetch,
  tries = 3,
  waitMs = 3000
): Promise<string | null> {
  let problem: string | null = null
  for (let i = 0; i < tries; i++) {
    if (i) await pause(waitMs)
    try {
      const res = await fetchImpl(`${url}/?forge-check=${Date.now()}`, {
        redirect: 'manual',
        headers: { 'Cache-Control': 'no-cache' },
        signal: AbortSignal.timeout(15_000)
      })
      problem = liveProblem(res.status, await res.text().catch(() => ''))
      if (!problem) return null
    } catch {
      return null
    }
  }
  return problem
}
