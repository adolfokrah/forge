import { useHarnesses } from '@renderer/queries/harnesses'
import { harnessById, tileUrl } from '@renderer/lib/harness-info'

/** An AI helper's square brand tile, as an image source (undefined until it's loaded). */
export function useAgentTile(id: string): string | undefined {
  const info = harnessById(useHarnesses(), id)
  return info ? tileUrl(info.meta.tile) : undefined
}
