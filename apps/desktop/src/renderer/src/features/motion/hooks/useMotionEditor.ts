import { useResolvedTheme } from '@renderer/hooks/useResolvedTheme'
import { useMotionEditorUrl } from '@renderer/queries/motion'

/** The editor's address for the open video (started when Motion is showing), and retrying. */
export function useMotionEditor(
  projectId: string,
  videoId: string | null,
  active: boolean
): { url: string | null; loading: boolean; error: string | null; retry: () => void } {
  const theme = useResolvedTheme()
  const q = useMotionEditorUrl(projectId, videoId, theme, active)
  return {
    url: q.data ?? null,
    loading: q.isFetching && !q.data,
    error: q.error ? q.error.message : null,
    retry: () => void q.refetch()
  }
}
