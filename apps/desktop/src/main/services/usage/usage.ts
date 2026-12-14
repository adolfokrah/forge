import type { AgentId, AgentUsage, UsageWindow } from '@shared/models'
import { getDb } from '../../lib/db'
import { emit } from '../../lib/events'
import { getUserEnv } from '../agents/shell-env'
import { agentProgram, findAgentBinary } from '../agents/locations'
import { withAppServer } from '../agents/codex/app-server'
import { e2eHome } from '../../lib/e2e'
import { run } from '../../lib/process'
import { DSH_VERSION } from '../agents/pins'
import { deepseekGrant } from '../agents/deepseek/grant'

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
  emit('usage:changed', { agent: usage.agent, usage })
  return usage
}

/** Forgets the cached plan usage after the AI's account changes. */
export function clearAgentUsage(agent: AgentId): void {
  getDb().prepare('DELETE FROM kv WHERE key = ?').run(`usage:${agent}`)
  emit('usage:changed', { agent, usage: null })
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

/* ---------- DeepSeek ---------- */

interface Wallet {
  currency?: string
  balance?: string
}
interface DeepSeekSummary {
  code?: number
  data?: {
    biz_code?: number
    biz_data?: {
      normal_wallets?: Wallet[]
      bonus_wallets?: Wallet[]
      total_costs?: { currency?: string; amount?: string }[]
    }
  }
}

/** DeepSeek reports a prepaid balance, not plan windows. */
export function parseDeepSeekBalance(raw: unknown, now = new Date()): AgentUsage | null {
  const summary = raw as DeepSeekSummary
  const data = summary?.data?.biz_data
  if (summary?.code !== 0 || summary.data?.biz_code !== 0 || !data) return null
  const wallets = [...(data.normal_wallets ?? []), ...(data.bonus_wallets ?? [])].filter(
    (w): w is Required<Wallet> => typeof w.balance === 'string' && typeof w.currency === 'string'
  )
  const costs = (data.total_costs ?? []).filter(
    (c): c is { currency: string; amount: string } =>
      typeof c.amount === 'string' && typeof c.currency === 'string'
  )
  if (!wallets.length && !costs.length) return null
  const currency = wallets[0]?.currency ?? costs[0]?.currency ?? 'USD'
  const amount = wallets
    .filter((w) => w.currency === currency)
    .reduce((n, w) => n + (Number(w.balance) || 0), 0)
  const spent = costs
    .filter((c) => c.currency === currency)
    .reduce((n, c) => n + (Number(c.amount) || 0), 0)
  return {
    agent: 'deepseek',
    windows: [],
    blocked: false,
    blockedUntil: null,
    checkedAt: now.toISOString(),
    balance: { amount: amount.toFixed(2), currency },
    spent: costs.length ? { amount: spent.toFixed(2), currency } : null
  }
}

export async function refreshDeepSeekUsage(): Promise<AgentUsage | null> {
  const grant = await deepseekGrant()
  if (!grant) return recalled('deepseek')
  let origin = 'https://platform.deepseek.com'
  try {
    const url = new URL(grant.issuer)
    if (url.protocol === 'https:') origin = url.origin
  } catch {
    // keep the default origin
  }
  try {
    const res = await fetch(`${origin}/api/v0/users/get_user_summary`, {
      headers: {
        accept: 'application/json',
        'x-dsh-auth-token': grant.token,
        'x-client-platform': 'web',
        'x-client-version': DSH_VERSION,
        'x-client-locale': 'en_US'
      },
      signal: AbortSignal.timeout(20_000)
    })
    if (!res.ok) return recalled('deepseek')
    const usage = parseDeepSeekBalance(await res.json())
    return usage ? remember(usage) : recalled('deepseek')
  } catch {
    return recalled('deepseek')
  }
}

/* ---------- Gemini (Antigravity CLI) ---------- */

interface AgyBucket {
  name?: string
  window?: string
  remaining_fraction?: number
  reset_time?: string
}
interface AgyGroup {
  name?: string
  buckets?: AgyBucket[]
}
interface AgyUsage {
  command?: { data?: { groups?: AgyGroup[] } }
}

const AGY_WINDOWS: Record<string, string> = {
  weekly: 'Weekly limit',
  five_hour: '5-hour limit',
  five_hour_limit: '5-hour limit',
  daily: 'Daily limit',
  monthly: 'Monthly limit'
}

/** Antigravity's quota groups, as `agy usage --json` reports them. */
export function parseAntigravityUsage(raw: unknown, now = new Date()): AgentUsage | null {
  const groups = ((raw as AgyUsage)?.command?.data?.groups ?? [])
    .map((g) => ({
      name: g.name ?? '',
      buckets: (g.buckets ?? []).filter(
        (b): b is Required<Pick<AgyBucket, 'remaining_fraction'>> & AgyBucket =>
          typeof b.remaining_fraction === 'number'
      )
    }))
    .filter((g) => g.buckets.length)
  if (!groups.length) return null
  const multi = groups.length > 1
  const windows: UsageWindow[] = []
  for (const group of groups) {
    for (const bucket of group.buckets) {
      const remaining = Math.max(0, Math.min(1, bucket.remaining_fraction))
      const base = AGY_WINDOWS[bucket.window ?? ''] ?? bucket.name ?? 'Limit'
      const label = multi && group.name ? `${group.name} · ${base}` : base
      const resetsAt = bucket.reset_time ? new Date(bucket.reset_time) : null
      windows.push({
        label,
        usedPercent: pct((1 - remaining) * 100),
        resetsAt: resetsAt && !Number.isNaN(resetsAt.getTime()) ? resetsAt.toISOString() : null
      })
    }
  }
  const usable = groups.filter((g) => g.buckets.every((b) => (b.remaining_fraction ?? 0) > 0))
  const blocked = usable.length === 0
  let blockedUntil: string | null = null
  if (blocked) {
    const resetTimes = groups
      .map((g) => Math.max(...g.buckets.map((b) => (b.reset_time ? Date.parse(b.reset_time) : 0))))
      .filter((t) => t > 0)
    if (resetTimes.length) blockedUntil = new Date(Math.min(...resetTimes)).toISOString()
  }
  return { agent: 'antigravity', windows, blocked, blockedUntil, checkedAt: now.toISOString() }
}

export async function refreshAntigravityUsage(
  opts: { allowInstalled?: boolean } = {}
): Promise<AgentUsage | null> {
  const prog = await agentProgram('antigravity', await getUserEnv(), opts).catch(() => null)
  if (!prog) return recalled('antigravity')
  const res = await run(prog.bin, ['usage', '--json'], {
    env: prog.env,
    timeoutMs: 30_000
  }).catch(() => null)
  if (!res || res.code !== 0) return recalled('antigravity')
  try {
    const usage = parseAntigravityUsage(JSON.parse(res.stdout))
    return usage ? remember(usage) : recalled('antigravity')
  } catch {
    return recalled('antigravity')
  }
}

/* ---------- both ---------- */

export async function getUsage(): Promise<AgentUsage[]> {
  if (e2eHome()) return []
  const [codex, deepseek, antigravity] = await Promise.all([
    refreshCodexUsage(),
    refreshDeepSeekUsage(),
    refreshAntigravityUsage()
  ])
  return [recalled('claude'), codex, deepseek, antigravity].filter(
    (u): u is AgentUsage => u !== null
  )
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
