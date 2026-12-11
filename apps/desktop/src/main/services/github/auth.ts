import { safeStorage, shell } from 'electron'
import { getDb } from '../../lib/db'
import { emit } from '../../lib/events'

// Sign in to GitHub through the "Forge Desktop" GitHub App, with the device flow:
// GitHub shows a code, the person enters it on github.com, Forge receives a token.
// No client secret is involved (a desktop app can't keep one). The token is
// encrypted with the macOS Keychain (Electron safeStorage) before it is stored.

export const GITHUB_CLIENT_ID = 'Iv23lifZhnNgATyt20Pj'
export const GITHUB_APP_SLUG = 'forge-desktop'
export const INSTALL_URL = `https://github.com/apps/${GITHUB_APP_SLUG}/installations/new`

const KEY = 'github:token'

export interface GitHubAccount {
  login: string
  name: string | null
  avatarUrl: string
}

/* ---------- token storage ---------- */

export function saveToken(token: string): void {
  if (!safeStorage.isEncryptionAvailable())
    throw new Error('This Mac cannot store the sign-in securely.')
  const value = safeStorage.encryptString(token).toString('base64')
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(KEY, value)
}

/** The stored GitHub token, or null when signed out or unreadable. */
export function loadToken(): string | null {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(KEY) as
    { value: string } | undefined
  if (!row) return null
  try {
    return safeStorage.decryptString(Buffer.from(row.value, 'base64'))
  } catch {
    return null
  }
}

/** Signs out of GitHub on this Mac. */
export function clearToken(): void {
  getDb().prepare('DELETE FROM kv WHERE key = ?').run(KEY)
  emit('github:changed', { account: null })
}

/** The GitHub token; throws when GitHub isn't connected. */
export function requireToken(): string {
  const t = loadToken()
  if (!t) throw new Error('Connect GitHub first.')
  return t
}

/* ---------- API ---------- */

export class GitHubError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message)
  }
}

/** Calls the GitHub API as the signed-in person. */
export async function api<T>(
  path: string,
  init: RequestInit = {},
  token = requireToken()
): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      Authorization: `Bearer ${token}`,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers
    }
  })
  if (res.status === 401) {
    clearToken()
    throw new GitHubError('Your GitHub sign-in expired. Connect GitHub again.', 401)
  }
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      message?: string
      errors?: { message?: string }[]
    }
    const detail =
      body.errors
        ?.map((e) => e.message)
        .filter(Boolean)
        .join(' ') ||
      body.message ||
      res.statusText
    throw new GitHubError(detail, res.status)
  }
  return (res.status === 204 ? null : await res.json()) as T
}

/** The signed-in GitHub account, or null. */
export async function getAccount(): Promise<GitHubAccount | null> {
  const token = loadToken()
  if (!token) return null
  try {
    const u = await api<{ login: string; name: string | null; avatar_url: string }>(
      '/user',
      {},
      token
    )
    return { login: u.login, name: u.name, avatarUrl: u.avatar_url }
  } catch (e) {
    if (e instanceof GitHubError && e.status === 401) return null
    throw e
  }
}

/* ---------- device flow ---------- */

export interface DeviceCode {
  userCode: string
  verificationUri: string
  expiresAt: string
}

let polling: { cancelled: boolean } | null = null

async function post<T>(url: string, body: Record<string, string>): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  return (await res.json()) as T
}

/** Starts sign-in: returns the code to show, then finishes in the background. */
export async function startSignIn(): Promise<DeviceCode> {
  if (polling) polling.cancelled = true
  const code = await post<{
    device_code: string
    user_code: string
    verification_uri: string
    interval: number
    expires_in: number
    error?: string
  }>('https://github.com/login/device/code', { client_id: GITHUB_CLIENT_ID })
  if (!code.device_code) throw new Error('GitHub did not start the sign-in. Try again.')

  const job = { cancelled: false }
  polling = job
  void (async () => {
    let interval = code.interval || 5
    const end = Date.now() + code.expires_in * 1000
    while (!job.cancelled && Date.now() < end) {
      await new Promise((r) => setTimeout(r, interval * 1000))
      if (job.cancelled) return
      const res = await post<{ access_token?: string; error?: string; interval?: number }>(
        'https://github.com/login/oauth/access_token',
        {
          client_id: GITHUB_CLIENT_ID,
          device_code: code.device_code,
          grant_type: 'urn:ietf:params:oauth:grant-type:device_code'
        }
      ).catch(
        () => ({ error: 'network' }) as { access_token?: string; error?: string; interval?: number }
      )
      if (res.access_token) {
        saveToken(res.access_token)
        emit('github:changed', { account: await getAccount() })
        return
      }
      if (res.error === 'slow_down')
        interval = (res as { interval?: number }).interval ?? interval + 5
      else if (res.error === 'access_denied' || res.error === 'expired_token') break
    }
    if (!job.cancelled)
      emit('github:sign-in-failed', { message: 'GitHub sign-in was not finished. Try again.' })
  })()

  return {
    userCode: code.user_code,
    verificationUri: code.verification_uri,
    expiresAt: new Date(Date.now() + code.expires_in * 1000).toISOString()
  }
}

/** Stops a sign-in that is waiting for the person. */
export function cancelSignIn(): void {
  if (polling) polling.cancelled = true
  polling = null
}

/** Opens the page for installing Forge Desktop on GitHub. */
export async function openInstallPage(): Promise<void> {
  await shell.openExternal(INSTALL_URL)
}
