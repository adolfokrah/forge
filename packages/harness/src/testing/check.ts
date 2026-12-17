// The rules every harness's event stream follows, whatever AI is behind it.

import type { HarnessEvent } from '../contract/turn'

/** What's wrong with a finished turn's events, in plain words; empty when nothing is. */
export function checkTurnEvents(events: HarnessEvent[]): string[] {
  const problems: string[] = []
  const dones = events.filter((e) => e.type === 'done')
  if (dones.length !== 1) problems.push(`expected one "done" event, got ${dones.length}`)
  if (events.at(-1)?.type !== 'done') problems.push('the last event is not "done"')
  const open = new Set<string>()
  const seen = new Set<string>()
  for (const e of events) {
    if (e.type === 'step-start') {
      if (seen.has(e.step.id)) problems.push(`step ${e.step.id} started twice`)
      seen.add(e.step.id)
      open.add(e.step.id)
    }
    if (e.type === 'step-end') {
      if (!seen.has(e.id)) problems.push(`step ${e.id} ended without starting`)
      if (!open.delete(e.id)) problems.push(`step ${e.id} ended twice`)
    }
    if (e.type === 'step-output' && !seen.has(e.id))
      problems.push(`step ${e.id} printed output without starting`)
    if (e.type === 'session' && !e.sessionId) problems.push('a "session" event has no id')
  }
  return problems
}
