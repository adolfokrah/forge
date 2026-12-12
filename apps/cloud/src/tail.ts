// Live logs of a site: Cloudflare's tail sessions. Starting one gives a websocket address
// the app connects to straight; it carries each request, console line and error as it
// happens, and expires on its own after a while.

import { cf } from './cf'
import type { Env } from './env'

export interface TailSession {
  id: string
  url: string
  expiresAt: string
}

/** Opens a tail on the site's Worker. */
export async function startTail(env: Env, script: string): Promise<TailSession> {
  const t = await cf<{ id: string; url: string; expires_at: string }>(
    env,
    `/workers/scripts/${script}/tails`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }
  )
  return { id: t.id, url: t.url, expiresAt: t.expires_at }
}

/** Closes a tail the app is done with (an expired one is already gone). */
export async function stopTail(env: Env, script: string, id: string): Promise<void> {
  await cf(env, `/workers/scripts/${script}/tails/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  }).catch((e) => {
    if (!/not found|10007/i.test(String(e))) throw e
  })
}
