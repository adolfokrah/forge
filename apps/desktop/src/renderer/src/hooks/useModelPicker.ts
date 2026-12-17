import { useState } from 'react'
import type { Effort, ModelOption } from '@shared/models'
import { useModels, currentModel } from '@renderer/stores/models'
import { useModelOptions } from '@renderer/queries/models'
import { useAgentList } from '@renderer/queries/agents'
import { useAgentUsage } from '@renderer/queries/usage'
import { useUi } from '@renderer/stores/ui'
import { useComposerOptions } from '@renderer/features/chat/composerOptions'
import { useHarnesses } from '@renderer/queries/harnesses'
import { planRows, planUsage, type PlanRow } from '@renderer/lib/model-picker'

/**
 * The model picker (frame split-model): the AI plans on the left, the shown plan's models
 * on the right with how much of the plan is used, and how hard the AI thinks.
 */
export function useModelPicker(): {
  options: ModelOption[] | null
  open: boolean
  setOpen: (open: boolean) => void
  current: ModelOption | null
  plans: PlanRow[]
  /** The harness whose plan is shown on the right. */
  shownAgent: string
  showAgent: (agent: string) => void
  models: ModelOption[]
  usage: { percent: number; text: string } | null
  pick: (id: string) => void
  effort: Effort
  setEffort: (effort: string) => void
  setUp: () => void
} {
  const { selectedId, select } = useModels()
  const { options } = useModelOptions()
  const { agents } = useAgentList()
  const { usage } = useAgentUsage()
  const harnesses = useHarnesses()
  const { effort, setEffort } = useComposerOptions()
  const openSettings = useUi((s) => s.openSettings)
  const current = currentModel(options, selectedId)
  const [open, setOpenState] = useState(false)
  const [shown, setShown] = useState<string | null>(null)
  const agent = shown ?? current?.agent ?? harnesses[0]?.id ?? ''

  return {
    options,
    open,
    // Each time it opens it shows the plan of the model in use.
    setOpen: (next) => {
      setOpenState(next)
      if (next) setShown(null)
    },
    current,
    // While the models load, no plan is shown as needing setup.
    plans: options
      ? planRows(options, agents, harnesses)
      : harnesses.map((h) => ({
          agent: h.id,
          name: h.meta.planName,
          status: 'Checking…',
          ready: true
        })),
    shownAgent: agent,
    showAgent: (a) => setShown(a),
    models: (options ?? []).filter((m) => m.agent === agent),
    usage: planUsage(usage[agent as keyof typeof usage]),
    pick: (id) => {
      select(id)
      setOpenState(false)
    },
    effort,
    setEffort: (e) => {
      if (e) setEffort(e as Effort)
    },
    setUp: () => {
      setOpenState(false)
      openSettings('ai')
    }
  }
}
