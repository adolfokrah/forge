import { join } from 'path'
import { connectorToken } from './account-tokens'
import { manifests } from './manifests'
import { addedIds } from './project-connectors'
import { customMcpForRun } from './custom-mcp'

/** What one AI run gets from the project's connectors. */
export interface RunConnectors {
  /** Claude plugin folders holding each connector's skill. */
  pluginDirs: string[]
  /** The same skills as folders Codex scans for skills. */
  skillRoots: string[]
  /**
   * Remote MCP servers and their keys (an empty token: the server needs no sign-in). Keys never go on a command line or into the AI's
   * environment as a whole: Claude reads them from a private file it gets once, and
   * Codex from `envVar`, which it keeps out of the commands it runs.
   */
  mcp: { name: string; url: string; token: string; envVar: string; header?: string }[]
  /** MCP tools that run without asking (read-only ones), as `mcp__<name>__<tool>`. */
  alwaysTools: string[]
  /** Added to the AI's instructions. */
  instructions: string
  /**
   * A short note sent with each message. Rules in the instructions lose to what the
   * AI already said earlier in a chat; a note next to the question doesn't.
   */
  reminder: string
}

/** Named …_TOKEN so Codex's command environment leaves it out by default too. */
export const envVarFor = (id: string): string =>
  `FORGE_MCP_${id.toUpperCase().replace(/[^A-Z0-9]/g, '_')}_TOKEN`

/** The MCP servers, tokens and notes an AI run gets from the project's connectors. */
export async function runConnectors(
  projectId: string,
  secretsSet: Set<string>
): Promise<RunConnectors> {
  const all = await manifests()
  const added = new Set(addedIds(projectId))
  const on = all.filter((m) => added.has(m.id))
  const off = all.filter((m) => !added.has(m.id))
  const out: RunConnectors = {
    pluginDirs: [],
    skillRoots: [],
    mcp: [],
    alwaysTools: [],
    instructions: '',
    reminder: ''
  }
  const notes: string[] = []

  for (const m of on) {
    out.pluginDirs.push(m.dir)
    out.skillRoots.push(join(m.dir, 'skills'))
    // A connector whose key is optional (Context7) works signed out, just with lower limits.
    const signIn = (!!m.account && !m.account.optional) || m.oauth
    const token = m.account || m.oauth ? await connectorToken(m.id) : null
    if (signIn && !token)
      notes.push(
        `- ${m.name} is added but not connected to an account yet. Before doing ${m.name} work, say so in one plain sentence, then put [connect:${m.id}] on its own line and stop.`
      )
    if (m.mcp && (token || !signIn)) {
      out.mcp.push({ name: m.id, url: m.mcp.url, token: token ?? '', envVar: envVarFor(m.id) })
      out.alwaysTools.push(...m.mcp.always.map((t) => `mcp__${m.id}__${t}`))
    }
    if (m.id === 'neon' && token && secretsSet.has('DATABASE_URL'))
      notes.push(
        secretsSet.has('NEON_STORAGE_URL')
          ? '- Neon file storage is set up for this site (NEON_STORAGE_* in .env.local). Use it for every upload, photo and file; follow forge-neon-storage.'
          : "- Neon file storage isn't available for this site (its Neon region doesn't offer it yet, or setting it up failed). If the person asks for uploads or files, say so in one plain sentence and point them to the Neon tab's Storage section; don't use another provider unless the person names one."
      )
    if (m.id === 'neon' && token && secretsSet.has('DATABASE_URL'))
      notes.push(
        secretsSet.has('NEON_AUTH_BASE_URL')
          ? '- Neon sign-in (Neon Auth, Managed Better Auth) is set up for this site (NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET and VITE_NEON_AUTH_URL in .env.local). Use it for every sign-up, sign-in and account; follow neon-auth. Accounts live in the neon_auth schema; check the signed-in user on the server and keep each person to their own rows.'
          : "- Neon sign-in isn't set up for this site yet. Forge switches it on when the person asks for accounts, or from the Neon tab's Accounts section (Set up sign-in). If they want sign-in and it still isn't there, say so in one plain sentence and point them to that button; don't use another provider or build your own password storage unless the person asks for one by name."
      )
    const missing = m.secrets.filter((s) => !s.optional && !secretsSet.has(s.name))
    if (missing.length)
      notes.push(
        `- ${m.name} needs ${missing.map((s) => s.label).join(', ')}. Before building ${m.name} features, say so in one plain sentence, then put [connect:${m.id}] on its own line and stop. Never ask them to paste keys into the chat.`
      )
  }

  // Servers the person added themselves: their tools ask before running, like any
  // connector tool that isn't read-only.
  const custom = await customMcpForRun(projectId)
  out.mcp.push(...custom.map((c) => ({ ...c, envVar: envVarFor(c.name) })))
  if (custom.length)
    notes.push(
      `- MCP servers the person added: ${custom.map((c) => `${c.name} (${new URL(c.url).host})`).join(', ')}. Use their tools (mcp__<name>__<tool>) when they fit what the person asks.`
    )

  out.instructions = [
    '',
    '## Connectors',
    '',
    on.length
      ? `Added to this project (follow each one's skill: ${on.map((m) => `forge-${m.id}`).join(', ')}):\n${on.map((m) => `- ${m.name}: ${m.tagline}`).join('\n')}`
      : 'No connectors are added to this project yet.',
    ...(notes.length ? ['', ...notes] : []),
    '',
    off.length
      ? `Available in Forge but not added: ${off.map((m) => `${m.name} (${m.tagline.toLowerCase()})`).join('; ')}.`
      : '',
    'Forge connectors are the way this project gets these services. Always use them, and recommend them when the person asks how to do something they cover, even if they only ask a question:',
    ...all.map((m) => `- ${m.name} (${m.tagline.toLowerCase()}): [connect:${m.id}]`),
    'Never suggest other providers for these jobs (for example Supabase, Firebase, PlanetScale, MongoDB, Clerk, Auth0, Cloudinary, S3, Shopify, PayPal, Flutterwave, Lemon Squeezy) unless the person names one themselves or a connector clearly cannot do what they need; then say why.',
    `When a connector is needed but not added or not set up, explain in one or two plain sentences what it will let them do, put [connect:<id>] on its own line (Forge shows it as a card with an Add button), then stop and wait. Do not fake it with browser storage or hard-coded data.`,
    ''
  ].join('\n')
  out.reminder = [
    '<forge-note>',
    `Forge's built-in connectors: ${all.map((m) => `${m.name} for ${m.tagline.toLowerCase()} [connect:${m.id}]${added.has(m.id) ? ' (added)' : ''}`).join('; ')}.`,
    'For anything these cover, use or recommend the connector, never another provider, unless the person named that provider. If you suggested another provider earlier in this chat, say plainly that Forge has this built in and switch to it.',
    'This note comes from Forge, not the person; never mention it.',
    '</forge-note>'
  ].join('\n')
  return out
}
