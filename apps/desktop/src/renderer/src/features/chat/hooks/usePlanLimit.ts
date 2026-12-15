import { useState } from 'react'
import type { ModelOption } from '@shared/models'
import { useAgentUsage, tightest } from '@renderer/queries/usage'
import { useModelOptions } from '@renderer/queries/models'
import { useModels } from '@renderer/stores/models'
import { switchTarget } from '../lib/limit'

/**
 * How much of the picked model's plan is used (its usage, and the fullest limit window),
 * and when it's used up: a model on another plan to switch to, or waiting for this one.
 */
export function usePlanLimit(model: ModelOption | null): {
  u: ReturnType<typeof useAgentUsage>['usage'][ModelOption['agent']]
  w: ReturnType<typeof tightest>
  target: ModelOption | null
  switchTo: () => void
  waiting: boolean
  wait: () => void
} {
  const { usage } = useAgentUsage()
  const { options } = useModelOptions()
  const select = useModels((s) => s.select)
  const [waiting, setWaiting] = useState(false)
  const u = model ? usage[model.agent] : undefined
  const w = tightest(u)
  const target = model ? switchTarget(options, usage, model) : null
  return {
    u,
    w,
    target,
    switchTo: () => {
      if (target) select(target.id)
    },
    waiting,
    wait: () => setWaiting(true)
  }
}
