import { useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'
import { showBrowser } from '@renderer/features/preview/lib/show-site'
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
  // The Preview shows; main picks the tab: one already on the site goes to the page, else
  // a new tab opens it.
  const open = (): void => {
    showBrowser(projectId)
    openPreviewPage(projectId, path)
  }
  return { shot, open }
}
