import { useState } from 'react'
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query'
import type { RunApproval } from '@shared/models'
import { useApproveRun, useRetryPreview, useRunApprovalQuery } from '@renderer/queries/preview'

/** What the preview would run, and allowing it, retrying, or putting it off. */
export function useRunApproval(projectId: string): {
  query: UseQueryResult<RunApproval | null>
  approval: RunApproval | null | undefined
  retry: UseMutationResult<unknown, Error, void>
  later: boolean
  setLater: (later: boolean) => void
  sending: boolean
  error: string | null
  allow: () => Promise<void>
} {
  // What would run, read fresh each time (it must match what's on disk right now).
  const query = useRunApprovalQuery(projectId)
  const approval: RunApproval | null | undefined = query.data
  // Nothing to approve any more (or reading it failed): try starting, which checks again.
  const retry = useRetryPreview(projectId)
  const [later, setLater] = useState(false)
  const approve = useApproveRun(projectId)
  const sending = approve.isPending
  const error = approve.error?.message ?? null

  const allow = async (): Promise<void> => {
    if (!approval) return
    await approve.mutateAsync(approval.fingerprint).catch(() => undefined)
  }

  return { query, approval, retry, later, setLater, sending, error, allow }
}
