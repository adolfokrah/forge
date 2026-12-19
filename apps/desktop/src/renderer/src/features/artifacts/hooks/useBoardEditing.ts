import { useAutoFit } from './useAutoFit'
import type { BoardCore } from './useBoardCore'
import { useBuild } from './useBuild'
import { useCutPaste } from './useCutPaste'
import { useDeleteKey } from './useDeleteKey'
import { useFrameActions } from './useFrameActions'
import { useFrameDrag } from './useFrameDrag'
import { useFrameRequests } from './useFrameRequests'
import { useLookingAt } from './useLookingAt'
import { useNotes } from './useNotes'
import { usePageActions } from './usePageActions'
import { usePickedChange } from './usePickedChange'
import { useSiteSync } from './useSiteSync'
import { useSketch } from './useSketch'
import { useSketchDesign } from './useSketchDesign'
import { useTextEdits } from './useTextEdits'
import { useTidy } from './useTidy'
import { useToolShortcuts } from './useToolShortcuts'
import { useZoomShortcuts } from './useZoomShortcuts'

/** What changes the board: pages, frames, notes, drags, drawing, building, syncing and asking. */
export interface BoardEditing {
  pageActions: ReturnType<typeof usePageActions>
  frameActions: ReturnType<typeof useFrameActions>
  notes: ReturnType<typeof useNotes>
  frameDrag: ReturnType<typeof useFrameDrag>
  sketching: ReturnType<typeof useSketch>
  sketchDesign: ReturnType<typeof useSketchDesign>
  tidy: ReturnType<typeof useTidy>
  build: ReturnType<typeof useBuild>
  siteSync: ReturnType<typeof useSiteSync>
  requests: ReturnType<typeof useFrameRequests>
  picked: ReturnType<typeof usePickedChange>
  textEdits: ReturnType<typeof useTextEdits>
}

/** The board's actions and edits, with the keys and fitting that go with them. */
export function useBoardEditing(core: BoardCore): BoardEditing {
  const { projectId, active, chat, notices, boardPage, tools, selection, drags } = core
  const { setTarget, setDraft, lastStatus } = chat
  const { setHint, setError } = notices
  const { data, allFrames, pages, page, setPageSel, showPage, frames } = boardPage
  const { setTool, setGhost, setSpace, setZoomHeld, setZoomOut } = tools
  const { selIds, setSelIds, setSel } = selection
  const { shown } = core.shownFrames
  const { board, view, setView, fit, zoomAt, toBoard, framePoint } = core.boardView
  const { pictureOf, draftFor } = core.pictures
  const { setUndo, undoTimerRef } = core.undo
  const pageActions = usePageActions({
    projectId,
    pages,
    page,
    allFrames,
    showPage,
    setPageSel,
    setSelIds,
    setError,
    setHint,
    setUndo,
    undoTimerRef
  })
  const { moveToPage } = pageActions
  const frameActions = useFrameActions({
    projectId,
    page,
    setSel,
    setSelIds,
    setError,
    setUndo,
    undoTimerRef,
    setTarget,
    setDraft
  })
  useAutoFit({ active, allFrames, frames, page, showPage, fit, setSel })
  useToolShortcuts({ active, setSpace, setZoomHeld, setZoomOut, setTool, setGhost, setSelIds })
  useZoomShortcuts({ active, zoom: view.z, zoomAt, fit })
  useLookingAt({ active, projectId, page, view, board })
  const notes = useNotes({ projectId, frames, view, setTool, setSel, setError })
  const frameDrag = useFrameDrag({
    projectId,
    page,
    frames,
    shown,
    heights: core.heights.heights,
    view,
    setView,
    toBoard,
    setSelIds,
    setError,
    moveToPage,
    openNote: notes.openNote,
    ...drags
  })
  const sketching = useSketch({ view, framePoint, frames, shown, setSel })
  const { sketch, setSketch, mark, setMark } = sketching
  const sketchDesign = useSketchDesign({
    projectId,
    chat,
    sketch,
    setSketch,
    setMark,
    sketchAsk: sketching.sketchAsk,
    setSketchAsk: sketching.setSketchAsk,
    shown,
    fit,
    setTool,
    setError,
    pictureOf,
    draftFor
  })
  useCutPaste({ active, selIds, frames, allFrames, page, view, board, moveToPage, setHint })
  const tidy = useTidy({ projectId, page, data, fit, setError, setUndo, undoTimerRef })
  useDeleteKey({
    active,
    tool: tools.tool,
    sketch,
    setSketch,
    mark,
    setMark,
    frames,
    selIds,
    remove: frameActions.remove,
    removeFrames: frameActions.removeFrames
  })
  const build = useBuild({ projectId, lastStatus, pictureOf })
  const siteSync = useSiteSync({ projectId, data, chat, ask: core.ai.ask, setError })
  const requests = useFrameRequests({
    projectId,
    setTarget,
    setHint,
    pictureOf,
    askWith: core.ai.askWith
  })
  const picked = usePickedChange({ projectId, chat, setError, draftFor })
  const textEdits = useTextEdits({ projectId, chat, setError, draftFor })
  return {
    pageActions,
    frameActions,
    notes,
    frameDrag,
    sketching,
    sketchDesign,
    tidy,
    build,
    siteSync,
    requests,
    picked,
    textEdits
  }
}
