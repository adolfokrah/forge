import { useQuery } from '@tanstack/react-query'
import type { ToolStatus } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

export const toolsKey = ['setup', 'tools'] as const

const checkTools = (): Promise<ToolStatus[]> => unwrap(window.forge.setup.tools())

/** What Forge needs on this computer (git, Node…) and whether each is there. */
export function useSetupTools(opts: { fresh?: boolean } = {}): {
  tools: ToolStatus[] | null
  checkTools: () => void
} {
  const q = useQuery({
    queryKey: toolsKey,
    queryFn: checkTools,
    staleTime: Infinity,
    refetchOnMount: opts.fresh ? 'always' : true
  })
  return { tools: q.data ?? null, checkTools: () => void q.refetch() }
}

/** Checks the computer again and returns the result. */
export function recheckTools(): Promise<ToolStatus[]> {
  return queryClient.fetchQuery({ queryKey: toolsKey, queryFn: checkTools, staleTime: 0 })
}
