import type { ConnectorInfo } from '@shared/models'
import { readEnv, writeEnv } from '../settings/project-settings'
import { secretProblem } from '@shared/connector-secrets'
import { accountToken } from './account-tokens'
import { manifests } from './manifests'
import { loadOAuth, oauthToken } from './mcp-oauth'
import { callTool } from './mcp-client'
import { addedIds } from './project-connectors'

// The connectors registry: which connectors exist, which a project has added, their
// account keys and the site's keys. Manifests, per-project lists and account keys live
// in their own modules; this file re-exports them for callers.

export { CONNECTORS_DIR, manifests, type ConnectorManifest } from './manifests'
export { addedIds, addConnector, removeConnector } from './project-connectors'
export { accountToken, connectorToken, setAccountToken } from './account-tokens'

/* ---------- the site's keys (.env.local) ---------- */

/** Saves the site's keys for a connector in .env.local, checking each one first. */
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

/** Every connector, with how it stands for this project (what the Connectors tab shows). */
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
