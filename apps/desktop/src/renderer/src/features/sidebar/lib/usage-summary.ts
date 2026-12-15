import type { AgentId, AgentUsage } from '@shared/models'

/**
 * The line under "AI accounts": each signed-in AI and how much of its plan is used
 * (its fullest window), e.g. "Claude 33% · ChatGPT 78%". Empty when nothing is known.
 */
export function usageSummary(
  rows: { id: AgentId; name: string }[],
  usage: Partial<Record<AgentId, AgentUsage>>
): string {
  return rows
    .flatMap((r) => {
      const windows = usage[r.id]?.windows ?? []
      if (!windows.length) return []
      const used = Math.max(...windows.map((w) => w.usedPercent))
      return [`${r.name.replace(/ \(.*\)$/, '')} ${Math.round(used)}%`]
    })
    .join(' · ')
}
