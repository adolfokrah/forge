import { env } from 'cloudflare:workers'

/**
 * Server-only settings and secrets (from .env.local in the preview, and from
 * Cloudflare secrets once published). Never import this from browser code.
 */
export function serverEnv(name: string): string {
  const value = (env as unknown as Record<string, string | undefined>)[name] ?? process.env[name]
  if (!value) throw new Error(`${name} is not set. Add it in Forge: Project settings, Secrets & keys.`)
  return value
}
