import { readFile } from 'fs/promises'
import { readEnv } from '../settings/project-settings'

/* ---------- secrets: server-only values go to Cloudflare, never into public files ---------- */

const SECRET_PATTERNS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  // Stripe and Paystack secret and restricted keys, and Stripe webhook secrets.
  /\bsk_(?:live|test)_[0-9A-Za-z]{16,}/,
  /\brk_(?:live|test)_[0-9A-Za-z]{16,}/,
  /\bwhsec_[0-9A-Za-z]{16,}/,
  /\bgh[pousr]_[0-9A-Za-z]{30,}/,
  /\bnapi_[0-9a-z]{20,}/,
  /postgres(ql)?:\/\/[^:\s/]+:[^@\s]+@/,
  // Cloud and AI provider keys that would never belong in a public file.
  /\baws_secret_access_key\s*=/i,
  /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
  /\bsk-ant-[0-9A-Za-z_-]{20,}/,
  /\bsk-(?:proj-)?[0-9A-Za-z_-]{32,}/,
  /\bxox[abprs]-[0-9A-Za-z-]{10,}/,
  // Resend API keys and Sentry auth tokens.
  /\bre_[0-9A-Za-z]{6,}_[0-9A-Za-z]{16,}/,
  /\bsntry[su]_[0-9A-Za-z+/=_-]{20,}/,
  // Notion integration tokens (new and older formats).
  /\bntn_[0-9A-Za-z]{30,}/,
  // PostHog personal API keys (project keys, phc_, are public and fine).
  /\bphx_[0-9A-Za-z]{30,}/,
  /\bsecret_[0-9A-Za-z]{43}\b/,
  /"type"\s*:\s*"service_account"/
]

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
