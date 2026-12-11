import { readdir, readFile } from 'fs/promises'
import { dirname, join } from 'path'
import { z } from 'zod'
import { FORGE_PLUGIN_DIR } from '../agents/instructions'

// Connectors ship with Forge in resources/connectors/<id>/: connector.json (what
// the Connectors tab shows and what the AI gets), icon.svg, and a Claude plugin
// folder with the connector's skill (skills/forge-<id>/SKILL.md).

/** Where the connectors that ship with Forge live. */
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

/** A connector's connector.json, with its folder and icon. */
export type ConnectorManifest = z.infer<typeof Manifest> & { dir: string; icon: string }

let cache: ConnectorManifest[] | null = null
// While developing Forge, connector files are re-read each time so edits show without a restart.
const DEV = !!process.env['ELECTRON_RENDERER_URL']

/** Every connector that ships with Forge, sorted by name. */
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
