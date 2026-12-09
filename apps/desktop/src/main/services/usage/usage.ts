import type { AgentId, AgentUsage, UsageWindow } from '@shared/models'
import { getDb } from '../../lib/db'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { findAgentBinary } from '../agents/locations'
import { withAppServer } from '../agents/codex/app-server'
import { e2eHome } from '../../lib/e2e'

// Plan usage for each AI, so people see their limits before a prompt fails.
// Claude reports it on every run (rate_limit_event); Codex answers on request.

const iso = (unixSeconds: number | null | undefined): string | null =>
  typeof unixSeconds === 'number' && unixSeconds > 0
    ? new Date(unixSeconds * 1000).toISOString()
    : null

const pct = (n: number): number => Math.max(0, Math.min(100, Math.round(n)))

export function recordUsage(usage: AgentUsage): AgentUsage {
  return remember(usage)
}

function remember(usage: AgentUsage): AgentUsage {
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(`usage:${usage.agent}`, JSON.stringify(usage))
  emit('usage:changed', { usage })
  return usage
}

function recalled(agent: AgentId): AgentUsage | null {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(`usage:${agent}`) as
    { value: string } | undefined
  if (!row) return null
  const usage = JSON.parse(row.value) as AgentUsage
  // A block ends at its reset time even if nothing has been run since.
  if (usage.blocked && usage.blockedUntil && Date.parse(usage.blockedUntil) <= Date.now())
    return { ...usage, blocked: false, blockedUntil: null }
  return usage
}

/* ---------- Claude ---------- */

interface ClaudeRateLimitInfo {
  status?: string
  resetsAt?: number
  rateLimitType?: string
  unifiedWindows?: Record<string, { utilization?: number; resetsAt?: number }>
}

const CLAUDE_WINDOW_LABELS: Record<string, string> = {
  five_hour: '5-hour limit',
  seven_day: 'Weekly limit',
  seven_day_opus: 'Weekly Opus limit',
  seven_day_sonnet: 'Weekly Sonnet limit'
}

/** Reads the `rate_limit_info` from Claude's stream-json `rate_limit_event`. */
export function parseClaudeRateLimit(info: ClaudeRateLimitInfo, now = new Date()): AgentUsage {
  const windows: UsageWindow[] = Object.entries(info.unifiedWindows ?? {}).map(([key, w]) => ({
    label: CLAUDE_WINDOW_LABELS[key] ?? key.replace(/_/g, ' '),
    usedPercent: pct((w.utilization ?? 0) * 100),
    resetsAt: iso(w.resetsAt)
  }))
  const blocked = info.status === 'rejected'
  return {
    agent: 'claude',
    windows,
    blocked,
    blockedUntil: blocked ? iso(info.resetsAt) : null,
    checkedAt: now.toISOString()
  }
}

export function recordClaudeRateLimit(info: ClaudeRateLimitInfo): AgentUsage {
  return remember(parseClaudeRateLimit(info))
}

/* ---------- Codex ---------- */

interface CodexWindow {
  usedPercent: number
  windowDurationMins: number | null
  resetsAt: number | null
}
interface CodexRateLimits {
  rateLimits?: {
    primary: CodexWindow | null
    secondary: CodexWindow | null
    rateLimitReachedType: string | null
  }
}

function windowLabel(mins: number | null): string {
  if (!mins) return 'Limit'
  if (mins <= 300) return `${Math.round(mins / 60)}-hour limit`
  if (mins <= 10_080) return 'Weekly limit'
  return 'Monthly limit'
}

export function parseCodexRateLimits(res: CodexRateLimits, now = new Date()): AgentUsage {
  const rl = res.rateLimits
  const windows = [rl?.primary, rl?.secondary]
    .filter((w): w is CodexWindow => !!w)
    .map((w) => ({
      label: windowLabel(w.windowDurationMins),
      usedPercent: pct(w.usedPercent),
      resetsAt: iso(w.resetsAt)
    }))
  const full = windows.find((w) => w.usedPercent >= 100)
  const blocked = !!rl?.rateLimitReachedType || !!full
  return {
    agent: 'codex',
    windows,
    blocked,
    blockedUntil: blocked ? (full?.resetsAt ?? windows[0]?.resetsAt ?? null) : null,
    checkedAt: now.toISOString()
  }
}

export async function refreshCodexUsage(): Promise<AgentUsage | null> {
  const env = await getUserEnv()
  const binary = await findAgentBinary('codex', env)
  if (!binary) return null
  try {
    const res = await withAppServer(binary, env, (s) =>
      s.request<CodexRateLimits>('account/rateLimits/read', {})
    )
    return remember(parseCodexRateLimits(res))
  } catch {
    return recalled('codex')
  }
}

/* ---------- both ---------- */

export async function getUsage(): Promise<AgentUsage[]> {
  if (e2eHome()) return []
  const codex = await refreshCodexUsage()
  return [recalled('claude'), codex].filter((u): u is AgentUsage => u !== null)
}

export function isBlocked(agent: AgentId): AgentUsage | null {
  const u = recalled(agent)
  return u?.blocked ? u : null
}

/** "4:00 PM" today, or "Fri 9:00 AM" later in the week. */
export function whenText(isoTime: string | null): string {
  if (!isoTime) return 'later'
  const d = new Date(isoTime)
  const sameDay = d.toDateString() === new Date().toDateString()
  return sameDay
    ? d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
    : d.toLocaleString(undefined, { weekday: 'short', hour: 'numeric', minute: '2-digit' })
}
