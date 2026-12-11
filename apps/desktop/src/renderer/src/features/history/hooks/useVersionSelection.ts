import { useState } from 'react'
import type { Version } from '@shared/models'
import { restoreVersion, useVersions } from '@renderer/queries/history'
import { selectedVersionHash } from '../lib/versions'

/** The project's versions, which one is selected, its restore question, and restoring it. */
export function useVersionSelection(projectId: string): {
  versions: Version[] | null
  selected: string | null
  version: Version | null
  setSelected: (hash: string | null) => void
  confirming: boolean
  setConfirming: (confirming: boolean) => void
  busy: boolean
  error: string | null
  restore: () => Promise<void>
} {
  // Refreshed whenever a version is saved or restored (lib/query-events.ts).
  const versions = useVersions(projectId)
  const [picked, setPicked] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // The picked version while it still exists, else the newest.
  const selected = selectedVersionHash(versions, picked)
  const setSelected = (hash: string | null): void => {
    setPicked(hash)
    setConfirming(false)
    setError(null)
  }

  const version = versions?.find((v) => v.hash === selected) ?? null

  const restore = async (): Promise<void> => {
    if (!version) return
    setBusy(true)
    const res = await restoreVersion(projectId, version.hash)
    setBusy(false)
    setConfirming(false)
    if (res.success) setSelected(res.data.hash)
    else setError(res.error.message)
  }

  return {
    versions,
    selected,
    version,
    setSelected,
    confirming,
    setConfirming,
    busy,
    error,
    restore
  }
}
