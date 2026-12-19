import { useState } from 'react'
import { MOCK_PLANS, type MockEffort, type MockPlan } from '../content/app-mock'

/** The AI plan, model and thinking level picked in the homepage window's model picker. */
export function useModelChoice(): {
  plan: MockPlan
  model: string
  effort: MockEffort
  choosePlan: (plan: MockPlan) => void
  chooseModel: (model: string) => void
  chooseEffort: (effort: MockEffort) => void
} {
  const [plan, setPlan] = useState(MOCK_PLANS[0])
  const [model, setModel] = useState(MOCK_PLANS[0].models[0].name)
  const [effort, chooseEffort] = useState<MockEffort>('Medium')

  const choosePlan = (next: MockPlan): void => {
    if (!next.signedIn) return
    setPlan(next)
    setModel(next.models[0].name)
  }

  return { plan, model, effort, choosePlan, chooseModel: setModel, chooseEffort }
}
