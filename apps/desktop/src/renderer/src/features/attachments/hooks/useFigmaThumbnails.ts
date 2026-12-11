import { useQueries } from '@tanstack/react-query'
import { figmaThumbnail } from '@renderer/queries/attachments'
import { limiter } from '../lib/limiter'

const THUMB_CONCURRENCY = 3
const thumbSlot = limiter(THUMB_CONCURRENCY)

/** Screen pictures load a few at a time, in list order, and are kept while the file is open. */
export function useFigmaThumbnails(path: string, ids: string[]): Record<string, string | null> {
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: ['figma', path, 'thumb', id],
      queryFn: () =>
        thumbSlot(async () => {
          const res = await figmaThumbnail(path, id)
          return res.success ? res.data : null
        }),
      staleTime: Infinity
    }))
  })
  const thumbs: Record<string, string | null> = {}
  ids.forEach((id, i) => {
    if (results[i]?.isSuccess) thumbs[id] = results[i].data ?? null
  })
  return thumbs
}
