import type { Env } from './env'

/** A salt per site, derived from Forge Cloud's secret; the same across publishes. */
export async function siteSalt(env: Env, site: string): Promise<string> {
  return sha256(`${env.VISIT_SALT}:${site}`)
}

/** Hex SHA-256 of a text. */
export async function sha256(text: string): Promise<string> {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
