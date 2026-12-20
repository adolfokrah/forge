import { useState } from 'react'
import { MOCK_CHATS, MOCK_PLANS, type MockEffort, type MockPlan } from '../content/app-mock'

/** One chat's own choices, like the app: its AI plan, model, thinking and permission level. */
type Choice = { plan: MockPlan; model: string; effort: MockEffort; permission: number }

const START: Choice[] = MOCK_CHATS.map((c) => ({
  plan: MOCK_PLANS.find((p) => p.name === c.plan) ?? MOCK_PLANS[0],
  model: c.model,
  effort: 'Medium',
  permission: 0
}))

/**
 * The homepage window's model and permission pickers. Each chat keeps its own choices, so
 * two chats can run different AIs; picking one changes only the open chat.
 */
export function useModelChoice(current: number): {
  plan: MockPlan
  model: string
  effort: MockEffort
  permission: number
  /** Each chat's AI tile, for the sidebar. */
  tiles: string[]
  /** Each chat's model name, for the sidebar's second line. */
  models: string[]
  choosePlan: (plan: MockPlan) => void
  chooseModel: (model: string) => void
  chooseEffort: (effort: MockEffort) => void
  choosePermission: (permission: number) => void
} {
  const [choices, setChoices] = useState(START)
  const now = choices[current] ?? START[0]
  const change = (patch: Partial<Choice>): void =>
    setChoices((all) => all.map((c, i) => (i === current ? { ...c, ...patch } : c)))

  return {
    ...now,
    tiles: choices.map((c) => c.plan.tile),
    models: choices.map((c) => c.model),
    choosePlan: (next) => {
      if (next.signedIn) change({ plan: next, model: next.models[0].name })
    },
    chooseModel: (model) => change({ model }),
    chooseEffort: (effort) => change({ effort }),
    choosePermission: (permission) => change({ permission })
  }
}
