import type { ArtifactSize } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { SIZE_LABEL } from '../lib/constants'
import type { Tool } from '../types'
import { useDock } from '../hooks/useDock'
import { FrameSizeMenu } from './FrameSizeMenu'

/* ---------- the dock at the bottom ---------- */

/** The dock at the bottom of the board: tools, panels, tidy up and zoom. */
export function Dock({
  tool,
  setTool,
  zoom,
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
  const { menu, setMenu } = useDock()
  return (
    <div className="art-dock" onMouseDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        className={cn('icon-btn', tool === 'select' && 'on')}
        title="Select and move (V)"
        onClick={() => setTool('select')}
      >
        <Icon name="inspect" />
      </button>
      <button
        type="button"
        className={cn('icon-btn', tool === 'hand' && 'on')}
        title="Move around (H, or hold Space)"
        onClick={() => setTool('hand')}
      >
        <Icon name="move" />
      </button>
      <div className="art-menu-wrap">
        <button
          type="button"
          className={cn('icon-btn', tool === 'frame' && 'on')}
          title={`New frame: ${SIZE_LABEL[frameSize]} (F). Then click on the board to place it.`}
          onClick={() => {
            if (tool === 'frame') setMenu(!menu)
            else {
              setTool('frame')
              setMenu(true)
            }
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          >
            <path d="M6 2v14M12 2v14M2 6h14M2 12h14" />
          </svg>
        </button>
        {menu && (
          <FrameSizeMenu
            frameSize={frameSize}
            onPick={(s) => {
              setMenu(false)
              onFrameSize(s)
            }}
          />
        )}
      </div>
      <button
        type="button"
        className={cn('icon-btn', imagesOpen && 'on')}
        title="Images: drag your site's images onto frames"
        onClick={onImages}
      >
        <Icon name="file-media" />
      </button>
      <button
        type="button"
        className={cn('icon-btn', componentsOpen && 'on')}
        title="Components: drag them onto frames"
        onClick={onComponents}
      >
        <Icon name="symbol-class" />
      </button>
      <button
        type="button"
        className={cn('icon-btn', tool === 'draw' && 'on')}
        title="Draw on a frame, then turn it into a design (D)"
        onClick={() => setTool('draw')}
      >
        <Icon name="edit" />
      </button>
      <button
        type="button"
        className={cn('icon-btn', tool === 'note' && 'on')}
        title="Pin a note for the AI (N)"
        onClick={() => setTool('note')}
      >
        <Icon name="comment" />
      </button>
      <span className="sep" />
      {onTidy && (
        <button
          type="button"
          className="icon-btn"
          title="Tidy up this page: a row per group, even gaps"
          onClick={onTidy}
        >
          <Icon name="layout" />
        </button>
      )}
      <button type="button" className="icon-btn" title="Zoom out" onClick={onZoomOut}>
        <Icon name="zoom-out" />
      </button>
      <button type="button" className="art-zoom" title="Fit everything (Shift+1)" onClick={onFit}>
        {Math.round(zoom * 100)}%
      </button>
      <button type="button" className="icon-btn" title="Zoom in" onClick={onZoomIn}>
        <Icon name="zoom-in" />
      </button>
    </div>
  )
}
