import { loadSecret, saveSecret } from '../../lib/secure-store'
import type { OAuthState } from './oauth-logic'

// Each connector's sign-in, kept encrypted in the Keychain.

/** The Keychain name of a connector's sign-in. */
export const key = (id: string): string => `connector-oauth:${id}`

/** The connector's saved sign-in, if any. */
export function loadOAuth(id: string): OAuthState | null {
  const raw = loadSecret(key(id))
  if (!raw) return null
  try {
    return JSON.parse(raw) as OAuthState
  } catch {
    return null
  }
}

/** Saves the connector's sign-in. */
export const saveOAuth = (id: string, s: OAuthState): void => saveSecret(key(id), JSON.stringify(s))
