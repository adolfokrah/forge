import type { ArtifactFrame } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { isStyleFrame } from '../lib/frames'
import type { useBoardPointer } from '../hooks/useBoardPointer'
import type { useFrameDrag } from '../hooks/useFrameDrag'
import type { useFrameDrop } from '../hooks/useFrameDrop'
import type { useSketch } from '../hooks/useSketch'
import type { DropOn, NoteAt, Sizing } from '../types'
import { DropHint } from './DropHint'
import { FrameHead } from './FrameHead'
import { NotePin } from './NotePin'
import { ResizeHandles } from './ResizeHandles'
import { SketchLabelInput } from './SketchLabelInput'
import { SketchLayer } from './SketchLayer'

/** One frame on the board: its name bar, its live page, the drawing and notes on it, its handles. */
export function Frame({
  f,
  base,
  isSelected,
  isOnly,
  isLive,
  showHandles,
  z,
  k,
  reload,
  dropOn,
  sizing,
  noteAt,
  setFrameEl,
  tell,
  sketching,
  pointer,
  frameDrop,
  frameDrag
}: {
  f: ArtifactFrame
  /** Where frames are served; null until the board has loaded. */
  base: string | null
  isSelected: boolean
  /** The one selected frame. */
  isOnly: boolean
  isLive: boolean
  showHandles: boolean
  z: number
  k: number
  reload: number
  dropOn: DropOn | null
  sizing: Sizing | null
  noteAt: NoteAt | null
  setFrameEl: (id: string, el: HTMLIFrameElement | null) => void
  tell: (id: string, el: HTMLIFrameElement | undefined) => void
  sketching: ReturnType<typeof useSketch>
  pointer: ReturnType<typeof useBoardPointer>
  frameDrop: ReturnType<typeof useFrameDrop>
  frameDrag: ReturnType<typeof useFrameDrag>
}): React.JSX.Element {
  const { sketch, mark, typing, ink } = sketching
  return (
    <div
      data-frame-id={f.id}
      className={cn(
        'art-frame',
        f.size === 'phone' && 'phone',
        // The Site style frame stands out, like a design tool's components.
        isStyleFrame(f) && 'style-frame',
        // A component sheet: the site's page colour, a dashed purple outline.
        f.id.startsWith('cmp-') && 'cmp-sheet',
        isSelected && 'sel',
        isLive && 'live'
      )}
      style={{ left: f.x, top: f.y, width: f.w }}
      onMouseDown={(e) => pointer.onFrameDown(f, e)}
      onDragOver={(e) => frameDrop.onFrameDragOver(f, e)}
      onDragLeave={frameDrop.onFrameDragLeave}
      onDrop={(e) => frameDrop.onFrameDrop(f, e)}
    >
      <FrameHead f={f} k={k} onMouseDown={(e) => pointer.onHeadDown(f, e)} />
      <div className="art-frame-body" style={{ height: f.h }}>
        {sketch?.frame === f.id && <SketchLayer f={f} sketch={sketch} mark={mark} z={z} />}
        {dropOn?.frame === f.id && <DropHint dropOn={dropOn} k={k} />}
        {typing?.frame === f.id && (
          <SketchLabelInput
            typing={typing}
            ink={ink}
            z={z}
            onChange={sketching.startTyping}
            onKeyDown={sketching.onTypingKey}
            onDone={sketching.addText}
          />
        )}
        {base !== null && (
          <iframe
            key={`${reload}${f.drafting ? '-live' : ''}`}
            ref={(el) => {
              setFrameEl(f.id, el)
            }}
            title={f.name}
            src={f.drafting ? `${base}/__live/${f.id}` : `${base}/${f.id}.html?v=${f.version}`}
            sandbox="allow-scripts"
            scrolling="no"
            tabIndex={-1}
            onLoad={(e) => tell(f.id, e.currentTarget)}
          />
        )}
      </div>
      {showHandles && (
        <ResizeHandles
          f={f}
          k={k}
          sizing={sizing}
          onStart={frameDrag.startResize}
          onFitPage={frameDrag.fitPageAgain}
        />
      )}
      {f.notes.map((n) => (
        <NotePin
          key={n.id}
          n={n}
          noteAt={noteAt}
          k={k}
          showText={isOnly}
          onMouseDown={(e) => pointer.onNoteDown(f, n, e)}
        />
      ))}
    </div>
  )
}
