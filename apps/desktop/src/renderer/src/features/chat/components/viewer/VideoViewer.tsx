import { X } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle
} from '@renderer/components/ui/dialog'
import { useVideoViewerPanel } from '../../hooks/useVideoViewerPanel'
import { MediaVideo } from '../MediaVideo'

/** Forge's video viewer over the whole window: a chat video played large, like the image viewer. */
export function VideoViewer(): React.JSX.Element {
  const v = useVideoViewerPanel()
  return (
    <Dialog open={!!v.src} onOpenChange={(open) => !open && v.close()}>
      <DialogContent
        showCloseButton={false}
        onOpenAutoFocus={v.onOpenAutoFocus}
        overlayClassName="bg-black/85 backdrop-blur-[2px]"
        className="app-no-drag flex h-[calc(100vh-32px)] w-[calc(100vw-32px)] max-w-none flex-col gap-0 overflow-hidden rounded-[14px] border-white/10 bg-black/60 p-0 sm:max-w-none"
      >
        <DialogDescription className="sr-only">
          Space plays or pauses, the arrow keys skip, M mutes and Esc closes.
        </DialogDescription>
        <div className="flex h-12 flex-none items-center gap-1 px-3 text-white">
          <DialogTitle className="min-w-0 flex-1 truncate text-[14px] font-medium text-white">
            {v.name}
          </DialogTitle>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close"
            className="size-8 rounded-[8px] text-white/80 hover:bg-white/12 hover:text-white [&_svg]:size-[16px]"
            onClick={v.close}
          >
            <X />
          </Button>
        </div>
        <div className="min-h-0 flex-1 px-3 pb-3">
          {v.src && (
            <MediaVideo key={v.src} src={v.src} onError={v.close} startAt={v.startAt} inViewer />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
