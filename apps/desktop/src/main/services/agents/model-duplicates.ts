import type { ModelOption } from '@shared/models'

// One model, one row: when an AI runs a maker's models itself (Claude Code runs
// Anthropic's), another AI's copies of them (OpenCode's "anthropic/…") are left out of
// the picker while it has models to offer.

/** The models with other AIs' copies of a served maker's models left out. */
export function withoutDuplicates(
  models: ModelOption[],
  serves: { agent: string; makers: string[] }[]
): ModelOption[] {
  const served = new Set(
    serves
      .filter((s) => models.some((m) => m.agent === s.agent && m.available))
      .flatMap((s) => s.makers)
  )
  return models.filter(
    (m) =>
      !m.maker ||
      !served.has(m.maker) ||
      serves.some((s) => s.agent === m.agent && s.makers.includes(m.maker!))
  )
}
