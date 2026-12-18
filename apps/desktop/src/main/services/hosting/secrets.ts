import { readFile } from 'fs/promises'
import { readEnv } from '../settings/project-settings'
import { SECRET_PATTERNS } from '../../lib/secret-patterns'

/* ---------- secrets: server-only values go to Cloudflare, never into public files ---------- */

/** Non-VITE_ values from .env.local: server secrets. Exported for tests. */
export async function serverSecrets(dir: string): Promise<Record<string, string>> {
  const out: Record<string, string> = {}
  for (const v of await readEnv(dir))
    if (v.value && !v.key.startsWith('VITE_') && /^[A-Z_][A-Z0-9_]*$/.test(v.key))
      out[v.key] = v.value
  return out
}

/**
 * Server settings that aren't secret: Neon storage's address, region and bucket names, and
 * the Neon Auth address. The public bucket's address (VITE_NEON_STORAGE_PUBLIC_URL) and the
 * browser's sign-in address (VITE_NEON_AUTH_URL) contain them, so finding them in a page is
 * expected. NEON_AUTH_COOKIE_SECRET stays secret.
 */
const NOT_SECRET = new Set([
  'NEON_STORAGE_URL',
  'NEON_STORAGE_REGION',
  'NEON_STORAGE_BUCKET',
  'NEON_STORAGE_PUBLIC_BUCKET',
  'NEON_AUTH_BASE_URL',
  'NEON_AUTH_JWKS_URL'
])

/**
 * Refuses to publish when a public file contains a secret: a known key format,
 * or the literal value of a server secret from .env.local. Exported for tests.
 */
/** The secret values worth searching for (long enough, and really secret). */
export async function secretValues(dir: string): Promise<[string, string][]> {
  return Object.entries(await serverSecrets(dir)).filter(
    ([k, v]) => v.length >= 8 && !NOT_SECRET.has(k)
  )
}

export async function findLeaks(
  assets: { path: string; file: string }[],
  secrets: Record<string, string>
): Promise<string[]> {
  const values = Object.entries(secrets).filter(([k, v]) => v.length >= 8 && !NOT_SECRET.has(k))
  const leaks: string[] = []
  for (const a of assets) {
    // Every file is searched byte for byte, whatever its extension, except media whose
    // bytes can't hold readable text worth finding (images, fonts, audio, video).
    if (
      /\.(png|jpe?g|gif|webp|avif|ico|bmp|woff2?|ttf|otf|eot|mp3|mp4|m4a|wav|ogg|webm|mov|pdf)$/i.test(
        a.file
      )
    )
      continue
    // A file Forge can't read can't be checked, so it can't be published either.
    const bytes = await readFile(a.file).catch(() => null)
    if (!bytes) return [`${a.path} (Forge couldn’t read it to check it)`]
    if (bytes.length > 50 * 1024 * 1024) continue
    const text = bytes.toString('latin1')
    const hit =
      values.find(([, v]) => text.includes(v))?.[0] ??
      (SECRET_PATTERNS.some((re) => re.test(text)) ? 'a private key' : null)
    if (hit) leaks.push(`${a.path} (${hit})`)
  }
  return leaks
}
