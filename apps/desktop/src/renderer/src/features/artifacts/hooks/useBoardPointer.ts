import type { ArtifactFrame, ArtifactNote, ArtifactSize } from '@shared/models'
import type { NoteSpot, Sketch, Tool, View } from '../types'

/** Presses on the board, on a frame, on a frame's name and on a note, by tool. */
export function useBoardPointer({
  tool,
  setTool,
  space,
  zoomHeld,
  zoomAt,
  frameSize,
  setGhost,
  board,
  view,
  toBoard,
  sel,
  selIds,
  setSel,
  setSelIds,
  toggleSel,
  setNote,
  sketch,
  startStroke,
  addFrame,
  startMove,
  startBox,
  startPan,
  startNoteDrag,
  setHint
}: {
  tool: Tool
  setTool: (t: Tool) => void
  /** Space or Z held: the board takes the press, frames and notes don't. */
  space: boolean
  /** Z held: a press zooms in there (⌥ out). */
  zoomHeld: boolean
  zoomAt: (factor: number, cx?: number, cy?: number) => void
  frameSize: ArtifactSize
  setGhost: (g: { x: number; y: number } | null) => void
  board: React.RefObject<HTMLDivElement | null>
  view: View
  toBoard: (e: { clientX: number; clientY: number }) => { x: number; y: number }
  sel: string | null
  selIds: string[]
  setSel: (id: string | null) => void
  setSelIds: (ids: string[]) => void
  toggleSel: (id: string) => void
  setNote: (n: NoteSpot | null) => void
  sketch: Sketch | null
  startStroke: (f: ArtifactFrame, e: React.MouseEvent) => void
  addFrame: (size: ArtifactSize, at?: { x: number; y: number }) => Promise<void>
  startMove: (ids: string[], e: React.MouseEvent) => void
  startBox: (e: React.MouseEvent, keep: string[]) => void
  startPan: (e: React.MouseEvent) => void
  startNoteDrag: (f: ArtifactFrame, n: ArtifactNote, e: React.MouseEvent) => void
  setHint: (hint: string | null) => void
}): {
  onBoardDown: (e: React.MouseEvent) => void
  onFrameDown: (f: ArtifactFrame, e: React.MouseEvent) => void
  onHeadDown: (f: ArtifactFrame, e: React.MouseEvent) => void
  onNoteDown: (f: ArtifactFrame, n: ArtifactNote, e: React.MouseEvent) => void
} {
  /** The frame tool: drop a frame where the outline is (or the nearest free spot). */
  const drop = (e: React.MouseEvent): void => {
    e.stopPropagation()
    const at = toBoard(e)
    setGhost(null)
    setTool('select')
    void addFrame(frameSize, at)
  }
  const onBoardDown = (e: React.MouseEvent): void => {
    // Z held: the zoom tool zooms in where it's pressed, or out with ⌥.
    if (zoomHeld) {
      const r = board.current?.getBoundingClientRect()
      if (r) zoomAt(e.altKey ? 0.8 : 1.25, e.clientX - r.left, e.clientY - r.top)
      return
    }
    if (tool === 'frame' && !space) return drop(e)
    // Space or the hand tool moves the board from anywhere, frames and notes included.
    if (space || tool === 'hand') return startPan(e)
    if (e.target !== e.currentTarget && (e.target as HTMLElement).dataset.world === undefined)
      return
    setNote(null)
    // With the Select tool, dragging on empty board draws a box that selects frames
    // (Shift adds to the selection); the hand tool, Space or scrolling moves the board.
    if (tool === 'select') {
      const keep = e.shiftKey || e.metaKey ? selIds : []
      setSelIds(keep)
      startBox(e, keep)
      return
    }
    startPan(e)
  }

  const onFrameDown = (f: ArtifactFrame, e: React.MouseEvent): void => {
    if (space || tool === 'hand') return
    if (tool === 'frame') return drop(e)
    e.stopPropagation()
    if (tool === 'draw' && sketch?.sent === undefined) return startStroke(f, e)
    if (tool === 'note') {
      const r = board.current!.getBoundingClientRect()
      setNote({
        frame: f.id,
        x: Math.round((e.clientX - r.left - view.x) / view.z - f.x),
        y: Math.round((e.clientY - r.top - view.y) / view.z - f.y),
        left: Math.min(e.clientX - r.left + 12, r.width - 320),
        top: Math.min(e.clientY - r.top, r.height - 230)
      })
      return
    }
    // Shift- or Cmd-click adds the frame to the selection (or takes it out).
    if (e.shiftKey || e.metaKey) return toggleSel(f.id)
    // A click on a frame only selects it: from then on clicks go inside it (pick an
    // element, retype text). Frames move by dragging their name.
    if (sel !== f.id) {
      setHint('Click text to retype it · double-click anything to add it to the chat')
      setTimeout(() => setHint(null), 4000)
    }
    setSel(f.id)
  }
  /** A frame's name pressed: it's selected (or added with Shift) and the drag moves it. */
  const onHeadDown = (f: ArtifactFrame, e: React.MouseEvent): void => {
    if (space || tool !== 'select') return
    e.stopPropagation()
    if (e.shiftKey || e.metaKey) return toggleSel(f.id)
    // Dragging one of several selected frames moves them all.
    if (selIds.length > 1 && selIds.includes(f.id)) return startMove(selIds, e)
    setSel(f.id)
    startMove([f.id], e)
  }
  /** A note pressed: it's dragged to a new spot (not with the hand tool or Space). */
  const onNoteDown = (f: ArtifactFrame, n: ArtifactNote, e: React.MouseEvent): void => {
    if (space || tool === 'hand') return
    startNoteDrag(f, n, e)
  }
  return { onBoardDown, onFrameDown, onHeadDown, onNoteDown }
}
