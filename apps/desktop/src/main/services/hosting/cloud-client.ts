import { requireToken } from '../github/auth'

// Talking to Forge Cloud. The caller is identified by their GitHub sign-in; no Forge or
// Cloudflare keys live in the app.

export const FORGE_CLOUD = 'https://forge-cloud.forge-live.workers.dev'

class CloudError extends Error {
  constructor(
    message: string,
    /** Forge Cloud's reason, e.g. 'upgrade' when the site needs Pro. */
    public forgeCode?: string
  ) {
    super(message)
  }
}

/** Calls a Forge Cloud endpoint as the signed-in person and returns its JSON body. */
export async function cloud<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${FORGE_CLOUD}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${requireToken()}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers
    }
  }).catch(() => {
    throw new CloudError('Could not reach Forge hosting. Check your internet connection.')
  })
  const body = (await res.json().catch(() => ({}))) as T & { error?: string; code?: string }
  if (!res.ok) throw new CloudError(body.error ?? `Forge hosting said ${res.status}.`, body.code)
  return body
}
