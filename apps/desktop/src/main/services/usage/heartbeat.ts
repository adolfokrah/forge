import { app } from 'electron'
import { randomUUID } from 'crypto'
import type { AgentId } from '@shared/models'
import { getDb } from '../../lib/db'
import { getAppSettings } from '../settings/app-settings'
import { detectAgents } from '../agents/registry'
import { FORGE_CLOUD } from '../hosting/publish'

// Once a day while Forge is open, one anonymous heartbeat to Forge Cloud, so Forge's makers
// can see how many people use it. It holds a random install id made here (never anything
// from the computer or the person), the Forge version, the OS, and whether an AI is set up
// and a site has been published. "Send anonymous usage stats" in Settings turns it off.

const INSTALL_ID = 'usage:install-id'
// Long enough to read the Welcome screen, which says this and has the switch.
const FIRST_DELAY = 10 * 60 * 1000
const EVERY = 24 * 60 * 60 * 1000

export interface HeartbeatBody {
  id: string
  version: string
  os: 'mac' | 'windows' | 'linux'
  arch: 'arm64' | 'x64' | 'ia32' | 'arm'
  aiReady: boolean
  agent: AgentId | null
  published: boolean
}

function kvGet(key: string): string | null {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(key) as
    { value: string } | undefined
  return row?.value ?? null
}

/** This install's random id, made the first time and kept. */
export function installId(): string {
  const saved = kvGet(INSTALL_ID)
  if (saved) return saved
  const id = randomUUID()
  getDb().prepare('INSERT OR IGNORE INTO kv (key, value) VALUES (?, ?)').run(INSTALL_ID, id)
  return kvGet(INSTALL_ID) ?? id
}

export function osName(platform: NodeJS.Platform): HeartbeatBody['os'] {
  return platform === 'darwin' ? 'mac' : platform === 'win32' ? 'windows' : 'linux'
}

export function archName(arch: string): HeartbeatBody['arch'] {
  return arch === 'arm64' || arch === 'ia32' || arch === 'arm' ? arch : 'x64'
}

async function body(): Promise<HeartbeatBody> {
  const agents = await detectAgents().catch(() => [])
  const ready = agents.filter((a) => a.installed && a.loggedIn !== false)
  // The first ready AI, in the harnesses' order (Claude first).
  const agent = ready[0]
  const published = !!getDb().prepare("SELECT 1 FROM kv WHERE key LIKE 'site:%' LIMIT 1").get()
  return {
    id: installId(),
    // A copy run from source says so, and Forge's numbers leave it out.
    version: app.isPackaged ? app.getVersion() : `${app.getVersion()}-dev`,
    os: osName(process.platform),
    arch: archName(process.arch),
    aiReady: !!agent,
    agent: agent ? agent.id : null,
    published
  }
}

/** Sends one heartbeat if the person allows it. Never throws and never waits long. */
export async function sendHeartbeat(): Promise<void> {
  try {
    if (!getAppSettings().usageStats) return
    await fetch(`${FORGE_CLOUD}/v1/heartbeat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(await body()),
      signal: AbortSignal.timeout(5_000)
    })
  } catch {
    // Offline or Forge Cloud down: try again tomorrow.
  }
}

/** Installed Forge only (FORGE_STATS_DEV=1 to try it while developing). */
export function startHeartbeat(): void {
  if (!app.isPackaged && process.env['FORGE_STATS_DEV'] !== '1') return
  setTimeout(() => {
    void sendHeartbeat()
    setInterval(() => void sendHeartbeat(), EVERY).unref?.()
  }, FIRST_DELAY).unref?.()
}
