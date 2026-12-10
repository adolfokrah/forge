import { readdir, readFile } from 'fs/promises'
import { dirname, join } from 'path'
import { z } from 'zod'
import type { ConnectorInfo } from '@shared/models'
import { getDb } from '../../lib/db'
import { clearSecret, loadSecret, saveSecret } from '../../lib/secure-store'
import { FORGE_PLUGIN_DIR } from '../agents/instructions'
import { readEnv, writeEnv } from '../settings/project-settings'
import { secretProblem } from '@shared/connector-secrets'
import { loadOAuth, oauthToken } from './mcp-oauth'
import { callTool } from './mcp-client'

// Connectors ship with Forge in resources/connectors/<id>/: connector.json (what
// the Connectors tab shows and what the AI gets), icon.svg, and a Claude plugin
// folder with the connector's skill (skills/forge-<id>/SKILL.md).

export const CONNECTORS_DIR = join(dirname(FORGE_PLUGIN_DIR), 'connectors')

const Secret = z.object({
  name: z.string().regex(/^[A-Z][A-Z0-9_]*$/),
  label: z.string(),
  help: z.string(),
  /** Where to find the value; left out when it differs by provider (SMTP settings). */
  url: z.string().url().optional(),
  placeholder: z.string().optional(),
  pattern: z.string().optional(),
  patternHint: z.string().optional(),
  optional: z.boolean().optional(),
  /** Not a secret (an address or a host name): shown as typed instead of as dots. */
  plain: z.boolean().optional()
})

const Manifest = z.object({
  id: z.string().regex(/^[a-z][a-z0-9-]*$/),
  name: z.string(),
  publisher: z.string(),
  tagline: z.string(),
  category: z.string(),
  description: z.string(),
  canBuild: z.array(z.string()).default([]),
  tryAsking: z.array(z.string()).default([]),
  features: z
    .array(z.object({ icon: z.string(), title: z.string(), text: z.string() }))
    .default([]),
  actions: z.array(z.object({ text: z.string(), mode: z.enum(['always', 'asks']) })).default([]),
  links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
  account: z
    .object({
      label: z.string(),
      help: z.string(),
      url: z.string().url(),
      placeholder: z.string().optional(),
      /** The service works without a key too (a key only raises its limits). */
      optional: z.boolean().optional(),
      /** The same key is also the site's key with this name, unless a separate one is saved. */
      siteSecret: z.string().optional()
    })
    .nullable()
    .default(null),
  secrets: z.array(Secret).default([]),
  requires: z.array(z.string()).default([]),
  needsServer: z.boolean().default(false),
  mcp: z
    .object({
      url: z.string().url(),
      always: z.array(z.string()).default([]),
      /** Sign-in scopes to ask for, when the service offers more than Forge should have. */
      scopes: z.array(z.string()).optional(),
      /**
       * After signing in, Forge asks the service for the site's own key with this tool (a
       * sending-only Resend key, say) and saves it as `secret`; `token` finds it in the answer.
       */
      siteKey: z
        .object({
          secret: z.string(),
          tool: z.string(),
          args: z.record(z.string(), z.unknown()).default({}),
          token: z.string()
        })
        .optional()
    })
    .nullable()
    .default(null),
  /** "Connect with <name>": sign in through the MCP server's own OAuth (mcp-oauth.ts). */
  oauth: z.boolean().default(false)
})

export type ConnectorManifest = z.infer<typeof Manifest> & { dir: string; icon: string }

let cache: ConnectorManifest[] | null = null
// While developing Forge, connector files are re-read each time so edits show without a restart.
const DEV = !!process.env['ELECTRON_RENDERER_URL']

export async function manifests(): Promise<ConnectorManifest[]> {
  if (cache && !DEV) return cache
  const entries = await readdir(CONNECTORS_DIR, { withFileTypes: true }).catch(() => [])
  const list: ConnectorManifest[] = []
  for (const e of entries) {
    if (!e.isDirectory()) continue
    const dir = join(CONNECTORS_DIR, e.name)
    try {
      const m = Manifest.parse(JSON.parse(await readFile(join(dir, 'connector.json'), 'utf-8')))
      const svg = await readFile(join(dir, 'icon.svg')).catch(() => null)
      list.push({
        ...m,
        dir,
        icon: svg ? `data:image/svg+xml;base64,${svg.toString('base64')}` : ''
      })
    } catch {
      // A broken manifest is skipped rather than breaking the whole tab.
    }
  }
  cache = list.sort((a, b) => a.name.localeCompare(b.name))
  return cache
}

/* ---------- per project: which connectors are added ---------- */

const projectKey = (projectId: string): string => `connectors:${projectId}`

export function addedIds(projectId: string): string[] {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(projectKey(projectId)) as
    { value: string } | undefined
  try {
    const ids = row ? (JSON.parse(row.value) as unknown) : []
    return Array.isArray(ids) ? ids.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function setAdded(projectId: string, ids: string[]): void {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(projectKey(projectId), JSON.stringify([...new Set(ids)]))
}

/** Adds a connector and anything it needs (connectors can require others). */
export async function addConnector(projectId: string, id: string): Promise<void> {
  const all = await manifests()
  const want = new Set(addedIds(projectId))
  const visit = (cid: string): void => {
    const m = all.find((c) => c.id === cid)
    if (!m) throw new Error('Unknown connector.')
    if (want.has(cid) && cid !== id) return
    want.add(cid)
    m.requires.forEach(visit)
  }
  visit(id)
  setAdded(projectId, [...want])
}

/** Removes a connector and the ones that depend on it. Keys in .env.local are kept. */
export async function removeConnector(projectId: string, id: string): Promise<void> {
  const all = await manifests()
  const drop = new Set([id])
  let grew = true
  while (grew) {
    grew = false
    for (const m of all)
      if (!drop.has(m.id) && m.requires.some((r) => drop.has(r))) {
        drop.add(m.id)
        grew = true
      }
  }
  setAdded(
    projectId,
    addedIds(projectId).filter((x) => !drop.has(x))
  )
}

/* ---------- account keys (Keychain) ---------- */

const accountKey = (id: string): string => `connector-account:${id}`

export function accountToken(id: string): string | null {
  return loadSecret(accountKey(id))
}

/** The token an AI run uses: a pasted key first, else the "Connect with" sign-in (refreshed). */
export async function connectorToken(id: string): Promise<string | null> {
  return accountToken(id) ?? (await oauthToken(id))
}

export async function setAccountToken(id: string, token: string | null): Promise<void> {
  const m = (await manifests()).find((c) => c.id === id)
  if (!m?.account && !(m?.oauth && !token))
    throw new Error('This connector has no account to connect.')
  if (token) saveSecret(accountKey(id), token.trim())
  else clearSecret(accountKey(id))
}

/* ---------- the site's keys (.env.local) ---------- */

export async function setProjectSecrets(
  dir: string,
  id: string,
  values: Record<string, string>
): Promise<void> {
  const m = (await manifests()).find((c) => c.id === id)
  if (!m) throw new Error('Unknown connector.')
  const env = await readEnv(dir)
  for (const [name, value] of Object.entries(values)) {
    const secret = m.secrets.find((s) => s.name === name)
    if (!secret || !value.trim()) continue
    const problem = secretProblem(secret, value)
    if (problem) throw new Error(problem)
    const i = env.findIndex((v) => v.key === name)
    if (i >= 0) env[i] = { ...env[i], value: value.trim() }
    else env.push({ key: name, value: value.trim() })
  }
  await writeEnv(dir, env)
}

/* ---------- what the UI gets ---------- */

export async function listConnectors(projectId: string, dir: string): Promise<ConnectorInfo[]> {
  const added = new Set(addedIds(projectId))
  const env = new Set((await readEnv(dir)).filter((v) => v.value).map((v) => v.key))
  return (await manifests()).map((m) => ({
    id: m.id,
    name: m.name,
    publisher: m.publisher,
    tagline: m.tagline,
    category: m.category,
    description: m.description,
    canBuild: m.canBuild,
    tryAsking: m.tryAsking,
    features: m.features,
    actions: m.actions,
    links: m.links,
    icon: m.icon,
    account: m.account,
    secrets: m.secrets,
    requires: m.requires,
    needsServer: m.needsServer,
    added: added.has(m.id),
    oauth: m.oauth,
    oauthAccount: m.oauth ? (loadOAuth(m.id)?.account ?? null) : null,
    siteKeySecret: (m.oauth && m.mcp?.siteKey?.secret) || null,
    signedIn: m.oauth && !!loadOAuth(m.id),
    accountConnected: (!!m.account && !!accountToken(m.id)) || (m.oauth && !!loadOAuth(m.id)),
    secretsMissing: m.secrets.filter((s) => !s.optional && !env.has(s.name)).map((s) => s.name),
    secretsUnset: m.secrets.filter((s) => !env.has(s.name)).map((s) => s.name)
  }))
}

/**
 * Right after signing in: asks the service for the site's own key (Resend: a sending-only
 * key named after the project) and saves it in the project's .env.local. The key never
 * passes through the AI. Returns the key's name in the service.
 */
export async function makeSiteKey(id: string, dir: string, projectName: string): Promise<string> {
  const m = (await manifests()).find((c) => c.id === id)
  const site = m?.mcp?.siteKey
  if (!m?.mcp || !site) throw new Error('This connector can’t make a key for the site.')
  const token = await oauthToken(id)
  if (!token) throw new Error(`Connect with ${m.name} first.`)
  const name = `Forge – ${projectName}`.slice(0, 50)
  const text = await callTool(m.mcp.url, token, site.tool, { ...site.args, name })
  const key = new RegExp(site.token).exec(text)?.[1]
  if (!key) throw new Error(`${m.name} didn’t send back a key.`)
  await setProjectSecrets(dir, id, { [site.secret]: key })
  return name
}
