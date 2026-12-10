import { useQuery } from '@tanstack/react-query'
import type { ModelOption } from '@shared/models'
import { useModels, currentModel } from '@renderer/stores/models'
import { useAgentList } from './agents'

export const modelsKey = ['models'] as const

/** The models Forge can use; they only change when an AI account changes. */
export function useModelOptions(): { options: ModelOption[] | null; reload: () => void } {
  // Which AIs are ready (set up, signed in, which account): a sign-in or a new API key
  // loads the list again, so its models stop showing as unavailable.
  const { agents } = useAgentList()
  const ready = JSON.stringify(agents ?? null)
  const q = useQuery({
    queryKey: [...modelsKey, ready],
    // A failed check shows no models instead of an error.
    queryFn: async (): Promise<ModelOption[]> => {
      const res = await window.forge.models.list()
      return res.success ? res.data : []
    },
    staleTime: Infinity
  })
  return { options: q.data ?? null, reload: () => void q.refetch() }
}

/** The model to use now: the person's pick if still available, else the first usable one. */
export function useCurrentModel(): ModelOption | null {
  const { options } = useModelOptions()
  const selectedId = useModels((s) => s.selectedId)
  return currentModel(options, selectedId)
}
