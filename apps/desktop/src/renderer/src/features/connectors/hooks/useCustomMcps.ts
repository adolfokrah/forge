import { useState } from 'react'
import type { CustomMcp } from '@shared/models'
import { useCustomMcpAction, useCustomMcpList } from '@renderer/queries/customMcp'

/** The custom MCP servers added to the project: signing in again, removing, and adding one. */
export function useCustomMcps(projectId: string): {
  list: CustomMcp[]
  error: string | null
  busy: boolean
  signIn: (id: string) => void
  remove: (id: string) => void
  adding: boolean
  setAdding: (adding: boolean) => void
} {
  const { list, error } = useCustomMcpList(projectId)
  const action = useCustomMcpAction(projectId)
  const [adding, setAdding] = useState(false)
  return {
    list: list ?? [],
    error: error ?? action.error?.message ?? null,
    busy: action.isPending,
    signIn: (id) => action.mutate({ id, action: 'sign-in' }),
    remove: (id) => action.mutate({ id, action: 'remove' }),
    adding,
    setAdding
  }
}
