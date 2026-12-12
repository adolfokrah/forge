// A site's log history: Cloudflare Workers Logs, switched on for every site at publish.
// Lines are kept for a few days; the app shows them under the live stream.

import { CF, HttpError } from './cf'
import type { Env } from './env'

/** One kept log entry: a request the site handled, or a line its code logged. */
export interface SiteLogEvent {
  /** Unix ms. */
  time: number
  kind: 'request' | 'log'
  /** log, error, warn… for a log line; for a request, the invocation outcome. */
  level: string
  message: string
  requestId?: string
  method?: string
  path?: string
  status?: number
}

/** The newest events first, and whether older ones exist before `from`. */
export interface SiteLogPage {
  events: SiteLogEvent[]
  from: number
  to: number
  more: boolean
}

/** How long Cloudflare keeps the logs. */
export const RETENTION_MS = 7 * 86_400_000
export const MAX_EVENTS = 500

/** The settings that make Cloudflare keep a Worker's logs (script metadata). */
export const OBSERVABILITY = {
  enabled: true,
  head_sampling_rate: 1,
  logs: { enabled: true, invocation_logs: true, head_sampling_rate: 1 }
}

/** What Cloudflare's query returns, as far as Forge reads it. */
interface RawEvent {
  timestamp?: number
  $metadata?: {
    type?: string
    message?: string
    level?: string
    error?: string
    requestId?: string
    statusCode?: number
  }
  $workers?: {
    outcome?: string
    event?: {
      request?: { url?: string; method?: string }
      response?: { status?: number }
    }
  }
}

const path = (url: string | undefined): string | undefined => {
  if (!url) return undefined
  try {
    const u = new URL(url)
    return u.pathname + u.search
  } catch {
    return url
  }
}

/** One kept event as the app shows it. Exported for tests. */
export function normalizeEvent(raw: RawEvent): SiteLogEvent | null {
  const time = raw.timestamp
  if (typeof time !== 'number') return null
  const m = raw.$metadata ?? {}
  const w = raw.$workers ?? {}
  const request = w.event?.request
  if (m.type === 'cf-worker-event' || (request && m.message === undefined))
    return {
      time,
      kind: 'request',
      level: w.outcome ?? 'ok',
      message: m.error ?? '',
      requestId: m.requestId,
      method: request?.method,
      path: path(request?.url),
      status: w.event?.response?.status ?? m.statusCode
    }
  return {
    time,
    kind: 'log',
    level: m.level ?? 'log',
    message: m.message ?? m.error ?? '',
    requestId: m.requestId
  }
}

/** The site's kept log between `from` and `to`, newest first. */
export async function siteLogs(
  env: Env,
  script: string,
  from: number,
  to: number,
  limit = MAX_EVENTS
): Promise<SiteLogPage> {
  const res = await fetch(
    `${CF}/accounts/${env.ACCOUNT_ID}/workers/observability/telemetry/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.CF_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        queryId: crypto.randomUUID(),
        timeframe: { from, to },
        parameters: {
          datasets: ['cloudflare-workers'],
          filters: [{ key: '$metadata.service', operation: 'eq', type: 'string', value: script }]
        },
        view: 'events',
        limit,
        dry: true
      })
    }
  )
  const body = (await res.json().catch(() => ({}))) as {
    success?: boolean
    result?: { events?: { events?: RawEvent[] } }
    errors?: { message: string }[]
  }
  if (!res.ok || body.success === false) {
    const msg = body.errors?.map((e) => e.message).join('; ') ?? `Cloudflare said ${res.status}`
    throw new HttpError(
      502,
      res.status === 403 || /authoriz|permission|access/i.test(msg)
        ? 'Forge hosting can’t read kept logs yet (the Cloudflare token needs Workers Observability: Read).'
        : msg
    )
  }
  const events = (body.result?.events?.events ?? [])
    .map(normalizeEvent)
    .filter((e): e is SiteLogEvent => !!e)
    .sort((a, b) => b.time - a.time)
  return { events, from, to, more: events.length >= limit }
}
