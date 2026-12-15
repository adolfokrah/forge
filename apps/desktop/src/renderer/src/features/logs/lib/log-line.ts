import type { SiteLogLine } from '@shared/models'

/** A site log line split for the dock: its time of day (if it starts with one), then the rest. */
export function splitTime(text: string): { time: string | null; rest: string } {
  const m = /^(\d{2}:\d{2}:\d{2}) (.*)$/s.exec(text)
  return m ? { time: m[1], rest: m[2] } : { time: null, rest: text }
}

/** The last error among the lines, for "Fix with Forge" (null when there is none). */
export function lastError(lines: SiteLogLine[]): string | null {
  for (let i = lines.length - 1; i >= 0; i--)
    if (lines[i].level === 'error') return lines[i].text.trim().replace(/^✖ /, '')
  return null
}

/** Every error line, to hand the AI along with the request. */
export function errorLines(lines: SiteLogLine[]): string {
  return lines
    .filter((l) => l.level === 'error')
    .map((l) => l.text)
    .join('\n')
}

/** The separator above the kept entries: "— kept from the last hour —". */
export function keptLabel(rangeLabel: string): string {
  return `— kept from the ${rangeLabel.replace(/^Last /, 'last ')} —`
}
