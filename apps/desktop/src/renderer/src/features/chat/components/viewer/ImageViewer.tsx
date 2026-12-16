import { Dialog, DialogContent, DialogDescription } from '@renderer/components/ui/dialog'
import { useImageViewerPanel } from '../../hooks/useImageViewerPanel'
import { ViewerStage } from './ViewerStage'

/** Forge's image viewer over the whole window: an image from the chat, large and zoomable. */
export function ImageViewer(): React.JSX.Element {
  const v = useImageViewerPanel()
  return (
    <Dialog open={!!v.image} onOpenChange={(open) => !open && v.close()}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="bg-black/85 backdrop-blur-[2px]"
        className="app-no-drag h-[calc(100vh-32px)] w-[calc(100vw-32px)] max-w-none gap-0 overflow-hidden rounded-[14px] border-white/10 bg-black/60 p-0 sm:max-w-none"
      >
        <DialogDescription className="sr-only">
          Zoom with the wheel or a pinch, drag to move, and use the arrow keys for the others.
        </DialogDescription>
        {v.image && (
          <ViewerStage
            key={v.image.src}
            image={v.image}
            index={v.index}
            count={v.count}
            step={v.step}
            close={v.close}
            openOutside={v.openOutside}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
