import { useState } from 'react'
import { queryClient } from '@renderer/lib/query'
import { artifactsApi, useArtifactVersions } from '@renderer/queries/artifacts'
import { versionStep, type VersionStep } from '../lib/version-step'

/** The selected frame's saved versions, the one it shows, and switching between them. */
export function useFrameVersions({
  projectId,
  sel,
  version,
  active,
  setError
}: {
  projectId: string
  sel: string | null
  version: number | undefined
  active: boolean
  setError: (error: string | null) => void
}): {
  versions: { at: number }[] | undefined
  current: number | null
  /** The "‹ V4/5 ›" switcher on the frame's name row; null with fewer than two versions. */
  step: VersionStep | null
  stepTo: (id: string, at: number) => Promise<void>
  /** The Versions sheet (clicking "V4/5"): every version as a preview. */
  sheetOpen: boolean
  setSheetOpen: (open: boolean) => void
} {
  const [sheetOpen, setSheetOpen] = useState(false)
  /** The selected frame's saved versions. */
  const query = useArtifactVersions(projectId, sel, version, active)
  const versions = query.data?.versions
  const current = query.data?.current ?? null
  /** Shows a saved version in the frame. Every version stays, so it can be switched back. */
  const stepTo = async (id: string, at: number): Promise<void> => {
    const res = await artifactsApi().restoreVersion(projectId, id, at)
    if (!res.success) setError(res.error.message)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    await queryClient.invalidateQueries({ queryKey: ['artifact-versions', projectId] })
  }
  return {
    versions,
    current,
    step: versionStep(versions ?? [], current),
    stepTo,
    sheetOpen,
    setSheetOpen
  }
}
