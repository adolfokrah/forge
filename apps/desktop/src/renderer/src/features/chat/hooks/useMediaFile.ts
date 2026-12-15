import { useState } from 'react'
import { mediaUrl } from '@renderer/queries/media'
import { useImageViewer, type ViewerImage } from '@renderer/stores/imageViewer'

/** A project image as the viewer shows it. */
export const viewerImage = (projectId: string, path: string): ViewerImage => ({
  src: mediaUrl(projectId, path),
  name: path.split('/').pop() ?? path,
  projectId,
  path
})

/**
 * One image, video or sound in the project: where it loads from, whether it's gone, and
 * opening it in Forge's image viewer (with the reply's other images, when given).
 */
export function useMediaFile(
  projectId: string,
  path: string,
  gallery?: string[]
): { src: string; missing: boolean; onError: () => void; open: () => void } {
  const [missing, setMissing] = useState(false)
  const show = useImageViewer((s) => s.show)
  return {
    src: mediaUrl(projectId, path),
    missing,
    onError: () => setMissing(true),
    open: () => {
      const list = gallery?.includes(path) ? gallery : [path]
      show(
        list.map((p) => viewerImage(projectId, p)),
        list.indexOf(path)
      )
    }
  }
}
