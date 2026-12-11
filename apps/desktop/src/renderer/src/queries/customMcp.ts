import { useMutation, useQuery, type UseMutationResult } from '@tanstack/react-query'
import type { CustomMcp, CustomMcpInput } from '@shared/models'
import { queryClient, unwrap } from '@renderer/lib/query'

export const customMcpKey = (projectId: string) => ['custom-mcp', projectId] as const

/** The MCP servers the person added to this project themselves. */
export function useCustomMcpList(projectId: string): {
  list: CustomMcp[] | null
  error: string | null
} {
  const q = useQuery({
    queryKey: customMcpKey(projectId),
    queryFn: () => unwrap(window.forge.customMcp.list(projectId))
  })
  return { list: q.data ?? null, error: q.error?.message ?? null }
}

function show(projectId: string, next: CustomMcp[]): void {
  queryClient.setQueryData(customMcpKey(projectId), next)
}

/** Checks a server answers (signing in when it asks), then adds it. */
export function useAddCustomMcp(
  projectId: string
): UseMutationResult<CustomMcp[], Error, CustomMcpInput> {
  return useMutation({
    mutationFn: (input: CustomMcpInput) => unwrap(window.forge.customMcp.add(projectId, input)),
    onSuccess: (next) => show(projectId, next)
  })
}

/** Signs in to a server again, or takes it out of the project. */
export function useCustomMcpAction(
  projectId: string
): UseMutationResult<CustomMcp[], Error, { id: string; action: 'sign-in' | 'remove' }> {
  return useMutation({
    mutationFn: ({ id, action }: { id: string; action: 'sign-in' | 'remove' }) =>
      unwrap(
        action === 'sign-in'
          ? window.forge.customMcp.signIn(projectId, id)
          : window.forge.customMcp.remove(projectId, id)
      ),
    onSuccess: (next) => show(projectId, next)
  })
}
