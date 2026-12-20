// Limits per network on what anyone can make Forge Cloud do without (or before) a sign-in:
// checking a sign-in with GitHub, and adding to the public counters. Cloudflare's rate
// limiting bindings (wrangler.jsonc) count per location and are approximate: enough to stop
// one network flooding, not a strict limit.

export interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>
}

/** The network a request came from, as Cloudflare reports it. */
export const networkOf = (request: Request): string =>
  request.headers.get('cf-connecting-ip') ?? 'unknown'

/**
 * True while this key is within the limit. Also true where no limiter is bound (tests,
 * local runs) and when the limiter itself fails: a broken limiter must not lock people out.
 */
export async function within(limiter: RateLimiter | undefined, key: string): Promise<boolean> {
  if (!limiter) return true
  try {
    return (await limiter.limit({ key })).success
  } catch {
    return true
  }
}
