import type { ArtifactSize } from '@shared/models'
import {
  Cube as Box,
  Hand,
  Image,
  SquaresFour as LayoutDashboard,
  ChatTeardrop as MessageSquare,
  Cursor as MousePointer2,
  PencilSimpleLine as PenLine,
  MagnifyingGlassPlus as ZoomIn,
  MagnifyingGlassMinus as ZoomOut
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { Toggle } from '@renderer/components/ui/toggle'
import { IS_MAC } from '@renderer/lib/osWords'
import { cn } from '@renderer/lib/cn'
import { BAR_DIVIDER, DOCK_BUTTON, DOCK_ZOOM, TOOL_BAR } from '../lib/classes'
import { zoomKeyLabels } from '../lib/zoom-keys'
import type { Tool } from '../types'
import { DockFrameTool } from './DockFrameTool'
import { DockTip } from './DockTip'
import { DockToolButton } from './DockToolButton'

/** The dock at the bottom of the board: tools, panels, tidy up and zoom. */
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
  /** Tidy up this page (not on Components, whose sheets keep their grid). */
  onTidy?: () => void
  frameSize: ArtifactSize
  onFrameSize: (s: ArtifactSize) => void
  imagesOpen: boolean
  onImages: () => void
  componentsOpen: boolean
  onComponents: () => void
}): React.JSX.Element {
  const keys = zoomKeyLabels(IS_MAC)
  return (
    <div
      data-testid="dock"
      className={cn(TOOL_BAR, 'absolute bottom-3.5 left-1/2 z-30')}
      style={{ transform: `translateX(calc(-50% - ${shift / 2}px))` }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <DockToolButton tool={tool} value="select" label="Select and move" keys="V" setTool={setTool}>
        <MousePointer2 weight={tool === 'select' ? 'fill' : 'regular'} />
      </DockToolButton>
      <DockToolButton
        tool={tool}
        value="hand"
        label="Move around, or hold Space"
        keys="H"
        setTool={setTool}
      >
        <Hand weight={tool === 'hand' ? 'fill' : 'regular'} />
      </DockToolButton>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      <DockFrameTool
        tool={tool}
        setTool={setTool}
        frameSize={frameSize}
        onFrameSize={onFrameSize}
      />
      <DockTip label="Images: drag your site's images onto frames">
        <Toggle
          aria-label="Images"
          pressed={imagesOpen}
          onPressedChange={onImages}
          className={DOCK_BUTTON}
        >
          <Image weight={imagesOpen ? 'fill' : 'regular'} />
        </Toggle>
      </DockTip>
      <DockTip label="Components: drag them onto frames">
        <Toggle
          aria-label="Components"
          pressed={componentsOpen}
          onPressedChange={onComponents}
          className={DOCK_BUTTON}
        >
          <Box weight={componentsOpen ? 'fill' : 'regular'} />
        </Toggle>
      </DockTip>
      <DockToolButton
        tool={tool}
        value="draw"
        label="Draw on a frame, then turn it into a design"
        keys="D"
        setTool={setTool}
      >
        <PenLine weight={tool === 'draw' ? 'fill' : 'regular'} />
      </DockToolButton>
      <DockToolButton
        tool={tool}
        value="note"
        label="Pin a note for the AI"
        keys="N"
        setTool={setTool}
      >
        <MessageSquare weight={tool === 'note' ? 'fill' : 'regular'} />
      </DockToolButton>
      <Separator orientation="vertical" className={BAR_DIVIDER} />
      {onTidy && (
        <DockTip label="Tidy up this page: a row per group, even gaps">
          <Button
            variant="ghost"
            aria-label="Tidy up this page"
            className={DOCK_BUTTON}
            onClick={onTidy}
          >
            <LayoutDashboard />
          </Button>
        </DockTip>
      )}
      <DockTip label="Zoom out · hold Z and ⌥-click" keys={keys.out}>
        <Button variant="ghost" aria-label="Zoom out" className={DOCK_BUTTON} onClick={onZoomOut}>
          <ZoomOut />
        </Button>
      </DockTip>
      <DockTip label={`Fit everything · ${keys.reset} for 100%`} keys={keys.fit}>
        <Button variant="ghost" aria-label="Fit everything" className={DOCK_ZOOM} onClick={onFit}>
          {Math.round(zoom * 100)}%
        </Button>
      </DockTip>
      <DockTip label="Zoom in · hold Z and click" keys={keys.in}>
        <Button variant="ghost" aria-label="Zoom in" className={DOCK_BUTTON} onClick={onZoomIn}>
          <ZoomIn />
        </Button>
      </DockTip>
    </div>
  )
}
