import { CaretDown, Check, Cube, Palette } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { BOARD_PAGES, type BoardPageId } from '../../content/app-mock'
import { useBoardView } from '../../hooks/useBoardView'
import { BoardFrame } from './BoardFrame'
import { PANE_BUTTON, PANE_OUTLINE } from './classes'
import { MockDock, type DockTool } from './MockDock'
import { PagePicker } from './PagePicker'

type Actions = { onBuild: (frame: string) => void; onAsk: (frame: string) => void }

/**
 * The Design tab: a grey canvas with the board's pages (the shop's pages, Site style,
 * Components), picked at the top left. Each page keeps its own view.
 */
export function MockBoard(actions: Actions): React.JSX.Element {
  const [page, setPage] = useState<BoardPageId>('home')
  return <BoardCanvas key={page} page={page} setPage={setPage} {...actions} />
}

/**
 * One page of the board: drag to move around, pick a frame to build it or ask about it,
 * zoom with the dock.
 */
function BoardCanvas({
  page,
  setPage,
  onBuild,
  onAsk
}: Actions & { page: BoardPageId; setPage: (page: BoardPageId) => void }): React.JSX.Element {
  const data = BOARD_PAGES.find((p) => p.id === page)!
  const view = useBoardView({ pan: data.pan, zoom: data.zoom })
  const [picked, setPicked] = useState<string | null>(data.frames[0].name)
  const [tool, setTool] = useState<DockTool>('select')
  const box = useRef<HTMLDivElement>(null)
  const size = (): { w: number; h: number } => ({ w: box.current?.clientWidth ?? 600, h: box.current?.clientHeight ?? 700 })

  return (
    <div
      ref={box}
      className={`relative min-h-0 flex-1 touch-none overflow-hidden border-t border-(--am-line) bg-(--am-canvas) select-none ${view.dragging || tool === 'hand' ? 'cursor-grabbing' : 'cursor-default'}`}
      onPointerDown={view.onPointerDown}
      onPointerMove={view.onPointerMove}
      onPointerUp={view.onPointerUp}
      onPointerCancel={view.onPointerUp}
      onClick={(e) => {
        if (e.target === e.currentTarget) setPicked(null)
      }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ transform: `translate(${view.pan.x}px, ${view.pan.y}px) scale(${view.zoom})` }}
      >
        {data.frames.map((f) => (
          <BoardFrame key={f.name} frame={f} zoom={view.zoom} picked={picked === f.name} onPick={() => setPicked(f.name)} />
        ))}
      </div>

      <PagePicker page={page} onPick={setPage} />

      <div className="absolute top-3 right-3 flex gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
        <span className={`${PANE_BUTTON} ${PANE_OUTLINE} bg-(--am-ink-2)`}><Palette /> Match my site’s style <CaretDown className="size-[10px]! text-(--am-faint)" /></span>
        <span className={`${PANE_BUTTON} ${PANE_OUTLINE} bg-(--am-ink-2)`}><Cube /> Make components <CaretDown className="size-[10px]! text-(--am-faint)" /></span>
      </div>

      <div className="absolute bottom-3.5 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2" onPointerDown={(e) => e.stopPropagation()}>
        {picked && (
          <div className="flex items-center gap-1 rounded-[10px] border border-(--am-line-strong) bg-(--am-ink-2) p-1 pl-3 whitespace-nowrap shadow-[0_16px_40px_-16px_#000]">
            <Check className="size-3.5 text-(--am-muted)" />
            <span className="mr-1 ml-1.5 text-[13px]">{picked}</span>
            <button type="button" className="rounded-[6px] px-2 py-1 text-[13px] text-(--am-muted) hover:bg-(--am-ink-3) hover:text-(--am-paper)" onClick={() => onAsk(picked)}>
              Ask about it
            </button>
            <button type="button" className="h-7 rounded-[8px] bg-(--am-paper) px-3 text-[13px] font-medium text-(--am-ink)" onClick={() => onBuild(picked)}>
              {data.forge ? 'Apply to my site' : 'Build this'}
            </button>
          </div>
        )}
        <MockDock
          tool={tool}
          setTool={setTool}
          zoom={view.zoom}
          onZoomIn={() => view.zoomBy(1.25, size())}
          onZoomOut={() => view.zoomBy(1 / 1.25, size())}
          onFit={view.reset}
        />
      </div>
    </div>
  )
}
