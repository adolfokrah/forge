// The AI's steps in a clip, as the chat's step rows show them at a moment.
import type { AgentStep } from '@shared/models'

/** A step that starts at `at` seconds (it's done when the next one starts). */
export interface TimedStep {
  at: number
  label: string
  added: number
}

/** The steps started by `t`: earlier ones done, the newest running until `done`. */
export function stepsAt(steps: readonly TimedStep[], done: number, t: number): AgentStep[] {
  return steps
    .filter((s) => t >= s.at)
    .map((s, i) => {
      const end = steps[i + 1]?.at ?? done
      return {
        id: s.label,
        label: s.label,
        detail: null,
        state: t >= end ? 'done' : 'running',
        added: s.added || undefined
      }
    })
}
