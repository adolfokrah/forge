import { clearSecret, loadSecret, saveSecret } from '../../lib/secure-store'
import { manifests } from './manifests'
import { oauthToken } from './mcp-oauth'

/* ---------- account keys (Keychain) ---------- */

const accountKey = (id: string): string => `connector-account:${id}`

/** The account key pasted for a connector, if any. */
export function accountToken(id: string): string | null {
  return loadSecret(accountKey(id))
}

/** The token an AI run uses: a pasted key first, else the "Connect with" sign-in (refreshed). */
export async function connectorToken(id: string): Promise<string | null> {
  return accountToken(id) ?? (await oauthToken(id))
}

/** Saves (or, with null, forgets) a connector's account key. */
export async function setAccountToken(id: string, token: string | null): Promise<void> {
  const m = (await manifests()).find((c) => c.id === id)
  if (!m?.account && !(m?.oauth && !token))
    throw new Error('This connector has no account to connect.')
  if (token) saveSecret(accountKey(id), token.trim())
  else clearSecret(accountKey(id))
}
