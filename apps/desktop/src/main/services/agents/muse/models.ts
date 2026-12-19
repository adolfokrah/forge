import type { AgentStatus, ModelOption } from '@shared/models'
import { unavailableNote } from '../model-options'

/** Muse Code's models, its default first (Meta's public Muse Spark models). */
const MODELS = [
  { id: 'muse-spark-1.3', label: 'Muse Spark 1.3' },
  { id: 'muse-spark-1.2', label: 'Muse Spark 1.2' }
]

export const DEFAULT_MODEL = MODELS[0].id

/** Model ids Muse runs: its own, and newer ones in the same naming. */
export const isMuseModel = (id: string): boolean => /^muse-/.test(id)

/** Muse's models as picker entries. */
export function museOptions(agent: AgentStatus | undefined): ModelOption[] {
  const note = unavailableNote(agent, 'Muse')
  return MODELS.map((m) => ({
    ...m,
    family: 'muse',
    agent: 'muse',
    available: note === null,
    note
  }))
}
