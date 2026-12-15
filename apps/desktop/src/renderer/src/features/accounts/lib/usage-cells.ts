import type { AgentUsage } from '@shared/models'

/** How full a plan window is: quiet, nearly full (≥75%) or almost used up (≥90%). */
export type UsageLevel = 'low' | 'mid' | 'hi'

/** One cell in an AI's usage grid: "5-hour limit · 33% used · Resets 4:00 PM", or a money line. */
export interface UsageCell {
  label: string
  value: string
  /** 0 to 100 for a plan window; null for a balance or spend, which have no bar. */
  percent: number | null
  level: UsageLevel
  /** When the window resets, if known (ISO). */
  resetsAt: string | null
}

/** A money amount in its own currency, e.g. "$8.40". */
export function money(amount: { amount: string; currency: string }): string {
  const n = Number(amount.amount)
  if (!Number.isFinite(n)) return `${amount.currency} ${amount.amount}`
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: amount.currency.toUpperCase()
    }).format(n)
  } catch {
    return `${amount.currency} ${amount.amount}`
  }
}

/** How full a window is, for its colour. */
export function usageLevel(percent: number): UsageLevel {
  return percent >= 90 ? 'hi' : percent >= 75 ? 'mid' : 'low'
}

/** The cells the account menu shows for an AI: each plan window, then its balance and spend. */
export function usageCells(usage: AgentUsage | undefined): UsageCell[] {
  if (!usage) return []
  const windows = usage.windows.map((w): UsageCell => ({
    label: w.label,
    value: `${w.usedPercent}% used`,
    percent: w.usedPercent,
    level: usageLevel(w.usedPercent),
    resetsAt: w.resetsAt
  }))
  const cash = (label: string, amount: { amount: string; currency: string }): UsageCell => ({
    label,
    value: money(amount),
    percent: null,
    level: 'low',
    resetsAt: null
  })
  return [
    ...windows,
    ...(usage.balance ? [cash('Balance', usage.balance)] : []),
    ...(usage.spent ? [cash('Spent', usage.spent)] : [])
  ]
}
