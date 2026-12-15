import type { ArtifactSize } from '@shared/models'
import { Hand, MessageSquare, MousePointer2, PenLine } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { BAR_DIVIDER, DOCK_BUTTON, DOCK_ZOOM } from '../lib/classes'
import type { Tool } from '../types'
import { DockMoreMenu } from './DockMoreMenu'

/** The dock at the bottom of the board: the tools, more tools, and zoom (frames: .dock). */
export function Dock({
  tool,
  setTool,
  zoom,
  shift,
  onZoomIn,
  onZoomOut,
  onFit,
  onTidy,
  frameSize,
  onFrameSize,
  imagesOpen,
  onImages,
  componentsOpen,
  onComponents
}: {
  tool: Tool
  setTool: (t: Tool) => void
  zoom: number
  /** A panel's width on the board's right: the dock centres in what's left. */
  shift: number
  onZoomIn: () => void
  onZoomOut: () => void
  onFit: () => void
  onTidy?: () => void
  frameSize: ArtifactSize
  onFrameSize: (s: ArtifactSize) => void
  imagesOpen: boolean
  onImages: () => void
  componentsOpen: boolean
  onComponents: () => void
}): React.JSX.Element {
  return (
    <div
      data-testid="dock"
      className="absolute bottom-3.5 left-1/2 z-30 flex items-center gap-0.5 rounded-[12px] border border-line bg-ink-2 p-1 shadow-[0_16px_40px_-16px_#000]"
      style={{ transform: `translateX(calc(-50% - ${shift / 2}px))` }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <ToggleGroup
        type="single"
        spacing={0.5}
        value={tool}
        onValueChange={(v) => v && setTool(v as Tool)}
      >
        <ToggleGroupItem value="select" title="Select and move (V)" className={DOCK_BUTTON}>
          <MousePointer2 />
        </ToggleGroupItem>
        <ToggleGroupItem
          value="hand"
          title="Move around (H, or hold Space)"
          className={DOCK_BUTTON}
        >
          <Hand />
        </ToggleGroupItem>
        <ToggleGroupItem value="note" title="Pin a note for the AI (N)" className={DOCK_BUTTON}>
          <MessageSquare />
        </ToggleGroupItem>
        <ToggleGroupItem
          value="draw"
          title="Draw on a frame, then turn it into a design (D)"
          className={DOCK_BUTTON}
        >
          <PenLine />
        </ToggleGroupItem>
      </ToggleGroup>
      <DockMoreMenu
        tool={tool}
        frameSize={frameSize}
        onFrameSize={onFrameSize}
        imagesOpen={imagesOpen}
        onImages={onImages}
        componentsOpen={componentsOpen}
        onComponents={onComponents}
        onTidy={onTidy}
      />
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <Button variant="ghost" className={DOCK_ZOOM} title="Zoom out" onClick={onZoomOut}>
        −
      </Button>
      <Button
        variant="ghost"
        className={DOCK_ZOOM}
        title="Fit everything (Shift+1)"
        onClick={onFit}
      >
        {Math.round(zoom * 100)}%
      </Button>
      <Button variant="ghost" className={DOCK_ZOOM} title="Zoom in" onClick={onZoomIn}>
        ＋
      </Button>
    </div>
  )
}
