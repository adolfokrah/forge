import type { SiteLogLine } from '@shared/models'

// Turning Cloudflare's tail events into log lines. Pure: no connection here.

/** One event from a tail websocket: a request (or cron run) with what the code logged. */
export interface TailEvent {
  outcome?: string
  eventTimestamp?: number
  event?: {
    request?: { url?: string; method?: string }
    response?: { status?: number }
    cron?: string
  } | null
  logs?: { level?: string; message?: unknown[] }[]
  exceptions?: { name?: string; message?: string }[]
}

const MAX_LINE = 2000

const OUTCOMES: Record<string, string> = {
  exceededCpu: 'stopped: it used too much CPU time',
  exceededMemory: 'stopped: it used too much memory',
  canceled: 'the request was canceled',
  unknown: 'ended with an unknown outcome'
}

/** A time of day for a log line, in local time. */
export const clock = (ts: number | undefined): string =>
  (ts ? new Date(ts) : new Date()).toTimeString().slice(0, 8)

/** What an invocation outcome other than ok means, in words. */
export const outcomeText = (outcome: string): string => OUTCOMES[outcome] ?? outcome

const text = (parts: unknown[] = []): string =>
  parts
    .map((p) => {
      if (typeof p === 'string') return p
      try {
        return JSON.stringify(p)
      } catch {
        return String(p)
      }
    })
    .join(' ')
    .slice(0, MAX_LINE)

const path = (url: string | undefined): string => {
  if (!url) return ''
  try {
    const u = new URL(url)
    return u.pathname + u.search
  } catch {
    return url
  }
}

/** The lines for one event: a header, then what the site logged and any error. */
export function formatTailEvent(ev: TailEvent): SiteLogLine[] {
  const time = clock(ev.eventTimestamp)
  const failed = ev.outcome !== undefined && ev.outcome !== 'ok'
  const status = ev.event?.response?.status
  const head = ev.event?.request
    ? `${time} ${ev.event.request.method ?? 'GET'} ${path(ev.event.request.url)}${status ? ` ${status}` : ''}`
    : ev.event?.cron
      ? `${time} scheduled ${ev.event.cron}`
      : `${time} ${ev.outcome ?? 'event'}`
  const lines: SiteLogLine[] = [
    { text: head, level: failed || (status ?? 0) >= 500 ? 'error' : 'info' }
  ]
  for (const l of ev.logs ?? [])
    lines.push({
      text: `  ${l.level ?? 'log'}: ${text(l.message)}`,
      level: l.level === 'error' || l.level === 'warn' ? 'error' : 'dim'
    })
  for (const x of ev.exceptions ?? [])
    lines.push({
      text: `  ✖ ${x.name ?? 'Error'}: ${x.message ?? ''}`.slice(0, MAX_LINE),
      level: 'error'
    })
  if (failed && ev.outcome !== 'exception')
    lines.push({ text: `  ✖ ${outcomeText(ev.outcome ?? '')}`, level: 'error' })
  if (ev.outcome === 'exception' && !ev.exceptions?.length)
    lines.push({ text: '  ✖ the site’s code crashed', level: 'error' })
  return lines
}

/** The lines for one websocket message; nothing for one that isn't a tail event. */
export function parseTailMessage(data: string): SiteLogLine[] {
  try {
    const ev = JSON.parse(data) as TailEvent | null
    return ev && typeof ev === 'object' ? formatTailEvent(ev) : []
  } catch {
    return []
  }
}
