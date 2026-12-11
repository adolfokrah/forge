import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { AuthStatus, AuthUser } from '@shared/models'
import {
  removeAccount,
  setUpAccounts,
  switchToCurrentNeonProject,
  useAuthStatus,
  useAuthUsers
} from '@renderer/queries/neon'

/** People who signed up to the site (Neon Auth), and setting up, rebinding and removing. */
export function useAccounts(
  projectId: string,
  query: string
): {
  status: AuthStatus | undefined
  users: AuthUser[] | undefined
  error: string | null
  confirm: string | null
  setConfirm: (id: string | null) => void
  setUp: () => void
  settingUp: boolean
  rebind: () => void
  rebinding: boolean
  remove: (id: string) => void
  refresh: () => void
} {
  const client = useQueryClient()
  const [confirm, setConfirm] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)

  const base = ['neon', 'accounts', projectId]
  const statusQ = useAuthStatus(projectId)
  const status: AuthStatus | undefined = statusQ.data
  const usersQ = useAuthUsers(projectId, query, status)
  const users: AuthUser[] | undefined = usersQ.data
  const error = failed ?? (statusQ.error ?? usersQ.error)?.message ?? null

  const setUpM = useMutation({
    mutationFn: () => setUpAccounts(projectId),
    onError: (e) => setFailed(e.message),
    onSuccess: (next) => {
      setFailed(null)
      client.setQueryData([...base, 'status'], next)
      void client.invalidateQueries({ queryKey: base })
    }
  })

  // The person agrees to use the Neon project the site's database now points at.
  const rebindM = useMutation({
    mutationFn: () => switchToCurrentNeonProject(projectId),
    onError: (e) => setFailed(e.message),
    onSuccess: () => {
      setFailed(null)
      void client.invalidateQueries({ queryKey: ['neon'] })
    }
  })

  const removeM = useMutation({
    mutationFn: (id: string) => removeAccount(projectId, id),
    onMutate: () => setConfirm(null),
    onError: (e) => setFailed(e.message),
    onSuccess: () => {
      setFailed(null)
      void client.invalidateQueries({ queryKey: [...base, 'users'] })
    }
  })

  return {
    status,
    users,
    error,
    confirm,
    setConfirm,
    setUp: () => setUpM.mutate(),
    settingUp: setUpM.isPending,
    rebind: () => rebindM.mutate(),
    rebinding: rebindM.isPending,
    remove: (id) => removeM.mutate(id),
    refresh: () => void client.invalidateQueries({ queryKey: base })
  }
}
