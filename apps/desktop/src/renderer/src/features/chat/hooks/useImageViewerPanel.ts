import { openMedia } from '@renderer/queries/media'
import { useImageViewer, type ViewerImage } from '@renderer/stores/imageViewer'

/** The open image (if any), its place among the others, and the viewer's actions. */
export function useImageViewerPanel(): {
  image: ViewerImage | null
  index: number
  count: number
  close: () => void
  step: (by: number) => void
  openOutside: () => void
} {
  const { items, index, close, step } = useImageViewer()
  const image = index === null ? null : (items[index] ?? null)
  return {
    image,
    index: index ?? 0,
    count: items.length,
    close,
    step,
    openOutside: () => {
      if (image?.projectId && image.path)
        void openMedia(image.projectId, image.path).catch(() => undefined)
    }
  }
}
