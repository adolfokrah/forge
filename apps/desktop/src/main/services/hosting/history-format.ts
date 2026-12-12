import type { SiteLogEvent, SiteLogLine } from '@shared/models'
import { clock, outcomeText } from './tail-format'

// Turning kept log events (Forge Cloud's /logs) into the same lines the live tail shows.

const MAX_LINE = 2000

/** The lines for kept events, oldest first. */
export function formatHistory(events: SiteLogEvent[]): SiteLogLine[] {
  const lines: SiteLogLine[] = []
  for (const e of [...events].sort((a, b) => a.time - b.time)) {
    if (e.kind === 'request') {
      const failed = e.level !== 'ok'
      lines.push({
        text: `${clock(e.time)} ${e.method ?? 'GET'} ${e.path ?? ''}${e.status ? ` ${e.status}` : ''}`,
        level: failed || (e.status ?? 0) >= 500 ? 'error' : 'info'
      })
      if (e.message) lines.push({ text: `  ✖ ${e.message}`.slice(0, MAX_LINE), level: 'error' })
      else if (failed) lines.push({ text: `  ✖ ${outcomeText(e.level)}`, level: 'error' })
    } else
      lines.push({
        text: `  ${e.level}: ${e.message}`.slice(0, MAX_LINE),
        level: e.level === 'error' || e.level === 'warn' ? 'error' : 'dim'
      })
  }
  return lines
}
