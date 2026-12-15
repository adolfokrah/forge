import {
  CaretLeft as ChevronLeft,
  CaretRight as ChevronRight,
  ArrowSquareOut as ExternalLink,
  ArrowsOut as Maximize2,
  Minus,
  Plus,
  X
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { DialogTitle } from '@renderer/components/ui/dialog'
import { cn } from '@renderer/lib/cn'
import type { ViewerImage } from '@renderer/stores/imageViewer'
import { useImageViewerKeys } from '../../hooks/useImageViewerKeys'
import { useZoomPan } from '../../hooks/useZoomPan'
import { zoomLabel } from '../../lib/zoom'

const BAR_BUTTON =
  'size-8 rounded-[8px] text-white/80 hover:bg-white/12 hover:text-white [&_svg]:size-[16px]'

/** One image in the viewer: the bar (name, place, zoom, open elsewhere, close) and the zoomable image. */
export function ViewerStage({
  image,
  index,
  count,
  step,
  close,
  openOutside
}: {
  image: ViewerImage
  index: number
  count: number
  step: (by: number) => void
  close: () => void
  openOutside: () => void
}): React.JSX.Element {
  const { setBox, ...z } = useZoomPan()
  useImageViewerKeys(true, { step, zoomBy: z.zoomBy, fit: z.fitToView })
  return (
    <div className="flex size-full flex-col">
      <div className="flex h-12 flex-none items-center gap-1 px-3 text-white">
        <DialogTitle className="min-w-0 flex-1 truncate text-[14px] font-medium text-white">
          {image.name}
          {count > 1 && (
            <span className="ml-2 font-normal text-white/55">
              {index + 1} / {count}
            </span>
          )}
        </DialogTitle>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom out"
          className={BAR_BUTTON}
          onClick={() => z.zoomBy(0.8)}
        >
          <Minus />
        </Button>
        <Button
          variant="ghost"
          aria-label="Actual size"
          title="100%"
          className="h-8 min-w-14 rounded-[8px] px-2 font-mono text-[12.5px] text-white/80 hover:bg-white/12 hover:text-white"
          onClick={z.actualSize}
        >
          {zoomLabel(z.view.scale)}
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Zoom in"
          className={BAR_BUTTON}
          onClick={() => z.zoomBy(1.25)}
        >
          <Plus />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Fit to window"
          title="Fit (0)"
          className={BAR_BUTTON}
          onClick={z.fitToView}
        >
          <Maximize2 />
        </Button>
        {image.path && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open in your image viewer"
            title="Open in your image viewer"
            className={BAR_BUTTON}
            onClick={openOutside}
          >
            <ExternalLink />
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Close"
          className={BAR_BUTTON}
          onClick={close}
        >
          <X />
        </Button>
      </div>
      <div
        ref={setBox}
        className={cn(
          'relative min-h-0 flex-1 touch-none overflow-hidden select-none',
          z.view.scale > z.fit ? (z.dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        )}
        onWheel={z.onWheel}
        onPointerDown={z.onPointerDown}
        onPointerMove={z.onPointerMove}
        onPointerUp={z.onPointerUp}
        onDoubleClick={z.onDoubleClick}
      >
        <img
          src={image.src}
          alt={image.name}
          draggable={false}
          onLoad={z.onImageLoad}
          className="absolute top-1/2 left-1/2 max-w-none"
          style={{
            transform: `translate(-50%, -50%) translate(${z.view.x}px, ${z.view.y}px) scale(${z.view.scale})`,
            transition: z.dragging ? undefined : 'transform 120ms ease-out'
          }}
        />
        {count > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous image"
              className="absolute top-1/2 left-3 size-10 -translate-y-1/2 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white [&_svg]:size-5"
              onClick={() => step(-1)}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next image"
              className="absolute top-1/2 right-3 size-10 -translate-y-1/2 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white [&_svg]:size-5"
              onClick={() => step(1)}
            >
              <ChevronRight />
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
