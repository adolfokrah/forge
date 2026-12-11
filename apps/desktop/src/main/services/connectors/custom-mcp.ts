import { randomBytes } from 'crypto'
import type { CustomMcp, CustomMcpAuth, CustomMcpInput } from '@shared/models'
import { getDb } from '../../lib/db'
import { clearSecret, loadSecret, saveSecret } from '../../lib/secure-store'
import { connectOAuth, disconnectOAuth, loadOAuth, oauthToken } from './mcp-oauth'
import { listTools, McpHttpError } from './mcp-client'
import { authHeaders, customMcpId, HEADER_NAME, urlProblem } from './custom-mcp-rules'

// Remote MCP servers the person adds to a project themselves, next to Forge's built-in
// connectors. The list lives in Forge's database per project; a key the person pastes
// is kept in the Keychain, and the service's own sign-in goes through mcp-oauth.ts.
// Forge checks each server answers before saving it, and the AI gets every connected one.

interface Saved {
  id: string
  name: string
  url: string
  auth: CustomMcpAuth
  header: string | null
  tools: string[]
}

const listKey = (projectId: string): string => `custom-mcp:${projectId}`
const secretKey = (id: string): string => `custom-mcp-secret:${id}`

function load(projectId: string): Saved[] {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(listKey(projectId)) as
    { value: string } | undefined
  try {
    const list = row ? (JSON.parse(row.value) as unknown) : []
    return Array.isArray(list) ? (list as Saved[]) : []
  } catch {
    return []
  }
}

function store(projectId: string, list: Saved[]): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(listKey(projectId), JSON.stringify(list))
}

/** The key or sign-in token requests carry; null when it's missing (or sign-in ran out). */
async function secretFor(s: Saved): Promise<string | null> {
  if (s.auth === 'oauth') return oauthToken(s.id)
  if (s.auth === 'none') return null
  return loadSecret(secretKey(s.id))
}

const connected = (s: Saved): boolean =>
  s.auth === 'none' || (s.auth === 'oauth' ? !!loadOAuth(s.id) : !!loadSecret(secretKey(s.id)))

export function listCustomMcp(projectId: string): CustomMcp[] {
  return load(projectId).map((s) => ({ ...s, connected: connected(s) }))
}

/**
 * Checks the server answers (listing its tools), signing in first when "auto" finds it
 * wants a sign-in, then saves it. Nothing is saved when it doesn't answer.
 */
export async function addCustomMcp(
  projectId: string,
  input: CustomMcpInput,
  openBrowser: (url: string) => Promise<void>
): Promise<CustomMcp[]> {
  const url = input.url.trim()
  const name = input.name.trim() || new URL(url).hostname
  const problem = urlProblem(url)
  if (problem) throw new Error(problem)
  const list = load(projectId)
  if (list.some((s) => s.url === url)) throw new Error('That server is already in this project.')
  const secret = input.secret?.trim() || null
  const header = input.auth === 'api_key' ? input.header?.trim() || 'X-API-Key' : null
  if (header && !HEADER_NAME.test(header)) throw new Error('That header name isn’t valid.')
  if ((input.auth === 'bearer' || input.auth === 'api_key') && !secret)
    throw new Error('Paste the key first.')

  const id = customMcpId(name, randomBytes(3).toString('hex'))
  let auth: CustomMcpAuth = input.auth === 'auto' ? 'none' : input.auth
  let tools: string[]
  try {
    tools = await listTools(url, authHeaders(auth, header, secret))
  } catch (e) {
    // "Auto": a server that refuses without a sign-in gets its own sign-in in the browser.
    const refused = e instanceof McpHttpError && (e.status === 401 || e.status === 403)
    if (input.auth !== 'auto' || !refused) throw reachProblem(e)
    auth = 'oauth'
    const s = await connectOAuth(id, url, openBrowser)
    tools = await listTools(url, authHeaders('oauth', null, s.accessToken)).catch(async (err) => {
      await disconnectOAuth(id).catch(() => undefined)
      throw reachProblem(err)
    })
  }
  if (secret && auth !== 'oauth' && auth !== 'none') saveSecret(secretKey(id), secret)
  store(projectId, [...list, { id, name: name.slice(0, 60), url, auth, header, tools }])
  return listCustomMcp(projectId)
}

function reachProblem(e: unknown): Error {
  if (e instanceof McpHttpError && (e.status === 401 || e.status === 403))
    return new Error('The server refused that key. Check it and try again.')
  const why = e instanceof Error ? e.message : String(e)
  return new Error(`Forge couldn’t reach that MCP server (${why}).`)
}

/** Signs in again when the service's sign-in ran out. */
export async function signInCustomMcp(
  projectId: string,
  id: string,
  openBrowser: (url: string) => Promise<void>
): Promise<CustomMcp[]> {
  const s = load(projectId).find((x) => x.id === id)
  if (!s || s.auth !== 'oauth') throw new Error('That server has no sign-in.')
  await connectOAuth(s.id, s.url, openBrowser)
  return listCustomMcp(projectId)
}

/** Takes the server out of the project and forgets its key or sign-in. */
export async function removeCustomMcp(projectId: string, id: string): Promise<CustomMcp[]> {
  const list = load(projectId)
  const s = list.find((x) => x.id === id)
  if (!s) return listCustomMcp(projectId)
  store(
    projectId,
    list.filter((x) => x.id !== id)
  )
  clearSecret(secretKey(id))
  if (s.auth === 'oauth') await disconnectOAuth(id).catch(() => undefined)
  return listCustomMcp(projectId)
}

/** What one AI run gets: each connected server with the header its key goes in. */
export async function customMcpForRun(
  projectId: string
): Promise<{ name: string; url: string; token: string; header?: string }[]> {
  const out: { name: string; url: string; token: string; header?: string }[] = []
  for (const s of load(projectId)) {
    const secret = await secretFor(s)
    if (s.auth !== 'none' && !secret) continue
    out.push({
      name: s.id,
      url: s.url,
      token: secret ?? '',
      ...(s.auth === 'api_key' && s.header ? { header: s.header } : {})
    })
  }
  return out
}
