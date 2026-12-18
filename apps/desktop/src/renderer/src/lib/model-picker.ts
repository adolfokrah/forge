import type { AgentStatus, AgentUsage, HarnessInfo, ModelOption } from '@shared/models'

// The model picker's two panes: the AI plans on the left, the picked plan's models on
// the right. Pure, so it's easy to test; the hook is hooks/useModelPicker.ts.

/** One AI plan in the left pane. */
export interface PlanRow {
  /** The harness that runs the plan's models. */
  agent: string
  name: string
  /** "Claude pro · signed in", "Free models · ready", or what it needs first. */
  status: string
  /** Its models can be used now. */
  ready: boolean
}

/** The left pane: every AI plan, signed in or not, and what it needs (harnesses' order). */
export function planRows(
  options: ModelOption[],
  agents: AgentStatus[] | null,
  harnesses: HarnessInfo[]
): PlanRow[] {
  return harnesses.map(({ id, meta }) => {
    const name = meta.planName
    const ready = options.some((m) => m.agent === id && m.available)
    const a = agents?.find((x) => x.id === id)
    const plan = a?.installed ? a.plan : null
    // An AI with a tag of its own ("Free models") says that instead of "signed in".
    const status = ready
      ? meta.badge
        ? `${meta.badge} · ready`
        : `${plan ? `${name} ${plan}` : name} · signed in`
      : a?.installed && a.loggedIn === false
        ? 'Sign in to use it'
        : 'Set it up to use it'
    return { agent: id, name, status, ready }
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

/** A plan with more models than this gets a search box. */
export const SEARCH_FROM = 7

/** The models whose name or id has every word typed (case doesn't matter). */
export function filterModels(models: ModelOption[], query: string): ModelOption[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return models
  return models.filter((m) => {
    // The Free tag counts too: "free" finds the free models.
    const text = `${m.label} ${m.id}${m.free ? ' free' : ''}`.toLowerCase()
    return words.every((w) => text.includes(w))
  })
}
