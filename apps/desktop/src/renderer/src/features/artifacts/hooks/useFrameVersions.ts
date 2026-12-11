import { queryClient } from '@renderer/lib/query'
import { artifactsApi, useArtifactVersions } from '@renderer/queries/artifacts'

/** The selected frame's saved versions, and putting one back. */
export function useFrameVersions({
  projectId,
  sel,
  version,
  active,
  setError,
  setHint
}: {
  projectId: string
  sel: string | null
  version: number | undefined
  active: boolean
  setError: (error: string | null) => void
  setHint: (hint: string | null) => void
}): {
  versions: { at: number }[] | undefined
  restoreAt: (id: string, at: number) => Promise<void>
} {
  /** The selected frame's saved versions. */
  const versions = useArtifactVersions(projectId, sel, version, active)
  const restoreAt = async (id: string, at: number): Promise<void> => {
    const res = await artifactsApi().restoreVersion(projectId, id, at)
    if (!res.success) setError(res.error.message)
    await queryClient.invalidateQueries({ queryKey: ['artifacts', projectId] })
    setHint('Version restored. The one before it is still in Versions.')
    setTimeout(() => setHint(null), 3000)
  }
  return { versions: versions.data, restoreAt }
}
