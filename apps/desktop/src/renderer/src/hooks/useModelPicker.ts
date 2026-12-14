import { useState } from 'react'
import type { ModelOption } from '@shared/models'
import { useModels, currentModel } from '@renderer/stores/models'
import { useModelOptions } from '@renderer/queries/models'

/** The model picker: the models on offer grouped by family and the chosen one. */
export function useModelPicker(): {
  select: (id: string) => void
  options: ModelOption[] | null
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  current: ModelOption | null
  groups: { family: ModelOption['family']; items: ModelOption[] }[]
} {
  const { selectedId, select } = useModels()
  const { options } = useModelOptions()
  const [open, setOpen] = useState(false)
  const current = currentModel(options, selectedId)

  // Only the models of harnesses that are actually connected.
  const groups = (['claude', 'gpt', 'deepseek', 'antigravity'] as const).map((f) => ({
    family: f,
    items: (options ?? []).filter((m) => m.family === f && m.available)
  }))

  return { select, options, open, setOpen, current, groups }
}
