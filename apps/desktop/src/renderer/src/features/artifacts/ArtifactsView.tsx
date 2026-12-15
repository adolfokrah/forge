import { BoardBuild } from './components/BoardBuild'
import { BoardOverlays } from './components/BoardOverlays'
import { BoardSelection } from './components/BoardSelection'
import { BoardSide } from './components/BoardSide'
import { BoardTools } from './components/BoardTools'
import { BoardTop } from './components/BoardTop'
import { BoardWorld } from './components/BoardWorld'
import { useArtifactsBoard } from './hooks/useArtifactsBoard'
import { boardCursor } from './lib/board-state'

// Artifacts: a board where the AI sketches frames (standalone pages) to try ideas before
// anything is built. Frames come from the chat in Artifacts mode; the person moves them,
// pins notes (animations, rules, comments) and presses Build this on the one they want.
// The site doesn't change until then. Frame files live in .forge/artifacts (main process).

/** The Artifacts board: pages, frames, the dock, the side panel, and Build this. */
export function ArtifactsView({
  projectId,
  active
}: {
  projectId: string
  active: boolean
}): React.JSX.Element {
  const b = useArtifactsBoard(projectId, active)
  const { tool, space, setGhost } = b.core.tools
  const { board, view, toBoard } = b.core.boardView
  return (
    <div className="relative h-full min-h-0 overflow-hidden bg-ink">
      <div
        ref={board}
        data-testid="board"
        className="absolute inset-0 overflow-hidden select-none"
        style={{
          cursor: boardCursor(tool, space),
          // The design's dot grid, moving with the board.
          backgroundImage:
            'radial-gradient(color-mix(in srgb, var(--paper) 9%, transparent) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          backgroundPosition: `${view.x}px ${view.y}px`
        }}
        onMouseDown={b.parts.pointer.onBoardDown}
        onMouseMove={(e) => tool === 'frame' && setGhost(toBoard(e))}
        onMouseLeave={() => setGhost(null)}
      >
        <BoardWorld b={b} />
        <BoardTop b={b} />
        <BoardSelection b={b} />
        <BoardOverlays b={b} />
        <BoardTools b={b} />
        <BoardSide b={b} />
      </div>
      <BoardBuild b={b} />
    </div>
  )
}
