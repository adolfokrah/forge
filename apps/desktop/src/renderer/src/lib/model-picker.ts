import type { AgentId, AgentStatus, AgentUsage, ModelOption } from '@shared/models'

// The model picker's two panes: the AI plans on the left, the picked plan's models on
// the right. Pure, so it's easy to test; the hook is hooks/useModelPicker.ts.

export type Family = ModelOption['family']

/** The picker's families in order, with the AI that runs each and its plan's name. */
export const FAMILIES: { family: Family; agent: AgentId; name: string }[] = [
  { family: 'claude', agent: 'claude', name: 'Claude' },
  { family: 'gpt', agent: 'codex', name: 'ChatGPT' },
  { family: 'antigravity', agent: 'antigravity', name: 'Gemini' },
  { family: 'deepseek', agent: 'deepseek', name: 'DeepSeek' }
]

/** One AI plan in the left pane. */
export interface PlanRow {
  family: Family
  name: string
  /** "Claude pro · signed in", or what it needs first. */
  status: string
  /** Its models can be used now. */
  ready: boolean
}

/** The left pane: every AI plan, signed in or not, and what it needs. */
export function planRows(options: ModelOption[], agents: AgentStatus[] | null): PlanRow[] {
  return FAMILIES.map(({ family, agent, name }) => {
    const ready = options.some((m) => m.family === family && m.available)
    const a = agents?.find((x) => x.id === agent)
    const plan = a?.installed ? a.plan : null
    const status = ready
      ? `${plan ? `${name} ${plan}` : name} · signed in`
      : a?.installed && a.loggedIn === false
        ? 'Sign in to use it'
        : 'Set it up to use it'
    return { family, name, status, ready }
  })
}

/** A model's name without its maker: "Opus 5.5" for "Claude · Default (Opus 5.5)". */
export function shortModelLabel(label: string): string {
  const def = label.match(/Default \((.+)\)$/)
  if (def) return def[1]
  return label.replace(/^Claude( ·)? /, '')
}

/** The AI's own default model (Forge never picks models for it): shown as Recommended. */
export function isRecommended(model: ModelOption): boolean {
  return model.id === 'default'
}

/** How much of the plan is used, for the right pane's header: the weekly limit if known. */
export function planUsage(u: AgentUsage | undefined): { percent: number; text: string } | null {
  const windows = u?.windows ?? []
  if (!windows.length) return null
  const w = windows.find((x) => /^weekly limit$/i.test(x.label)) ?? windows[0]
  const percent = Math.round(w.usedPercent)
  const what = /^weekly limit$/i.test(w.label) ? 'this week' : `the ${w.label.toLowerCase()}`
  return { percent, text: `${percent}% of ${what}` }
}
