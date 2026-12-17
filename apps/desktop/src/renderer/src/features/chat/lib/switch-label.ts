import type { HarnessInfo, ModelOption } from '@shared/models'
import { harnessById } from '@renderer/lib/harness-info'
import { shortModelLabel } from '@renderer/lib/model-picker'

/** "Switched to Opus 5.5 · Claude": the model's short name and the AI that runs it. */
export function switchLabel(
  modelId: string,
  options: ModelOption[] | null,
  harnesses: HarnessInfo[]
): string {
  const model = options?.find((m) => m.id === modelId)
  // A model no longer listed keeps its id's last part ("big-pickle").
  const name = model ? shortModelLabel(model.label) : (modelId.split('/').at(-1) ?? modelId)
  const product = model ? harnessById(harnesses, model.agent)?.meta.product : null
  return `Switched to ${name}${product ? ` · ${product}` : ''}`
}
