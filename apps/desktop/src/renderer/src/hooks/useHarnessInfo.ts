import type { HarnessInfo } from '@shared/models'
import { useHarnesses } from '@renderer/queries/harnesses'
import { harnessById } from '@renderer/lib/harness-info'

/** One AI helper's wording, tile and sign-in options, as its harness describes them. */
export function useHarnessInfo(id: string): HarnessInfo | null {
  return harnessById(useHarnesses(), id)
}
