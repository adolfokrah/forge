import { useQuery } from '@tanstack/react-query'
import type { HarnessInfo } from '@shared/models'
import { unwrap } from '@renderer/lib/query'

/** Every AI helper's wording and tile, as its harness describes itself (they never change). */
export function useHarnesses(): HarnessInfo[] {
  const q = useQuery({
    queryKey: ['harnesses'],
    queryFn: () => unwrap(window.forge.agents.harnesses()),
    staleTime: Infinity
  })
  return q.data ?? NO_HARNESSES
}

const NO_HARNESSES: HarnessInfo[] = []
