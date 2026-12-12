import { useState } from 'react'
import type { GeneratedMedia } from '@shared/models'
import { mediaUrl, openMedia } from '@renderer/queries/media'

/** One image or video in a reply: where it loads from, whether it's gone, opening it. */
export function useMediaTile(
  projectId: string,
  media: GeneratedMedia
): { src: string; missing: boolean; onError: () => void; open: () => void } {
  const [missing, setMissing] = useState(false)
  const { path } = media
  return {
    src: mediaUrl(projectId, path),
    missing,
    onError: () => setMissing(true),
    open: () => void openMedia(projectId, path).catch(() => undefined)
  }
}
