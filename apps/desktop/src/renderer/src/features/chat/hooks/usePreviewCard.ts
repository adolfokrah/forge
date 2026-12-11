import { useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'
import { useUi } from '@renderer/stores/ui'
import { openPreviewPage, previewShot } from '@renderer/queries/preview'
import { shotKey } from '../lib/page-label'

/** The preview card's saved picture of the page, and opening the page in the Preview. */
export function usePreviewCard({
  projectId,
  path,
  reply,
  ready
}: {
  projectId: string
  path: string
  reply: string
  ready: boolean
}): { shot: { data: string | undefined; isFetching: boolean }; open: () => void } {
  const showTab = useUi((s) => s.showTab)
  // A screenshot of the page as it was built: taken once when the reply finishes, then
  // saved, so the card keeps showing it (not the site as it is now).
  const key = shotKey(projectId, path, reply)
  const shot = useQuery({
    queryKey: ['page-shot', key],
    queryFn: () => unwrap(previewShot(projectId, path, key)),
    enabled: ready,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: 1
  })
  const open = (): void => {
    showTab('preview')
    openPreviewPage(projectId, path)
  }
  return { shot, open }
}
