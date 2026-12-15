import { useState } from 'react'
import { mediaUrl, openMedia } from '@renderer/queries/media'

/** One image, video or sound in the project: where it loads from, whether it's gone, opening it. */
export function useMediaFile(
  projectId: string,
  path: string
): { src: string; missing: boolean; onError: () => void; open: () => void } {
  const [missing, setMissing] = useState(false)
  return {
    src: mediaUrl(projectId, path),
    missing,
    onError: () => setMissing(true),
    open: () => void openMedia(projectId, path).catch(() => undefined)
  }
}
