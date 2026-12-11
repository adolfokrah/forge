import { useEffect, useState } from 'react'
import { startVersionPreview, stopVersionPreview } from '@renderer/queries/history'

/** Runs an old version on its own preview server while mounted: its URL, or why it failed. */
export function useVersionPreview(
  projectId: string,
  hash: string
): { url: string | null; error: string | null } {
  const [url, setUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    void startVersionPreview(projectId, hash).then((res) => {
      if (!alive) return
      if (!res.success) setError(res.error.message)
      else if (res.data.status.state === 'running') setUrl(res.data.status.url)
      else
        setError(
          res.data.status.state === 'failed'
            ? res.data.status.message
            : 'The preview did not start.'
        )
    })
    // Closing the preview (or leaving the tab) stops its server and removes the copy.
    return () => {
      alive = false
      stopVersionPreview(projectId, hash)
    }
  }, [projectId, hash])

  return { url, error }
}
