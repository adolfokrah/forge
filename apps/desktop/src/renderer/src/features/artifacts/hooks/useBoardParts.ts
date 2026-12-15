import type { BoardCore } from './useBoardCore'
import type { BoardEditing } from './useBoardEditing'
import { useBoardPointer } from './useBoardPointer'
import { useComponentActions } from './useComponentActions'
import { useDropTarget } from './useDropTarget'
import { useFrameDrop } from './useFrameDrop'
import { useFrameEditMode } from './useFrameEditMode'
import { useFrameMessages } from './useFrameMessages'
import { useFrameVersions } from './useFrameVersions'
import { useFrameWidth } from './useFrameWidth'
import { useImages } from './useImages'
import { useInspectorWidth } from './useInspectorWidth'
import { useInstance } from './useInstance'
import { useSidePanel } from './useSidePanel'

/** What's inside and beside the frames: components, images, versions, the side panel, the pointer. */
export interface BoardParts {
  instance: ReturnType<typeof useInstance>
  dropTarget: ReturnType<typeof useDropTarget>
  componentActions: ReturnType<typeof useComponentActions>
  images: ReturnType<typeof useImages>
  frameDrop: ReturnType<typeof useFrameDrop>
  versions: ReturnType<typeof useFrameVersions>
  editMode: ReturnType<typeof useFrameEditMode>
  panel: ReturnType<typeof useInspectorWidth>
  side: ReturnType<typeof useSidePanel>
  frameWidth: ReturnType<typeof useFrameWidth>
  pointer: ReturnType<typeof useBoardPointer>
}

/** Components and images in frames, versions, messages from frames, the side panel and the pointer. */
export function useBoardParts(core: BoardCore, edit: BoardEditing): BoardParts {
  const { projectId, active, notices, boardPage, components, bridge, tools, selection } = core
  const { setTarget } = core.chat
  const { setHint, setError } = notices
  const { data, allFrames, pages, page, showPage } = boardPage
  const { frameEls } = bridge
  const { tool, setTool, space, setSpace, zoomHeld, setZoomHeld, frameSize, setGhost } = tools
  // Space or Z held: the board takes presses (pans or zooms), frames don't.
  const holding = space || zoomHeld
  const { sel, selIds, setSel, setSelIds, toggleSel } = selection
  const { selected, many } = core.shownFrames
  const { board, view, setView, viewNow, zoomAt, toBoard, framePoint } = core.boardView
  const { pictureOf } = core.pictures
  const { askWith } = core.ai
  const instance = useInstance({
    projectId,
    sel,
    components,
    frameEls,
    setTarget,
    setError,
    setHint,
    pictureOf,
    askWith
  })
  const { setInst, setElSel } = instance
  const dropTarget = useDropTarget({ hitAt: bridge.hitAt })
  const { setDropOn } = dropTarget
  const componentActions = useComponentActions({
    projectId,
    pages,
    page,
    allFrames,
    selected,
    showPage,
    setSel,
    setDropOn,
    hitAt: bridge.hitAt,
    pictureOf,
    askWith,
    setTarget,
    setHint
  })
  const images = useImages({
    projectId,
    active,
    setDropOn,
    hitAt: bridge.hitAt,
    pictureOf,
    askWith
  })
  const frameDrop = useFrameDrop({
    framePoint,
    dragOver: dropTarget.dragOver,
    setDropOn,
    dropComponent: componentActions.dropComponent,
    dropAsset: images.dropAsset
  })
  const versions = useFrameVersions({
    projectId,
    sel,
    version: selected?.version,
    active,
    setError
  })
  const editMode = useFrameEditMode({ frameEls, tool, space: holding, sel })
  useFrameMessages({
    projectId,
    sel,
    frameEls,
    liveHtml: bridge.liveHtml,
    hits: bridge.hits,
    setHeights: core.heights.setHeights,
    saveHeight: core.heights.saveHeight,
    pictureOf,
    setTarget,
    setHint,
    setInst,
    setElSel,
    setPicked: edit.picked.setPicked,
    setEdits: edit.textEdits.setEdits,
    board,
    viewNow,
    zoomAt,
    setView,
    setSpace,
    setZoomHeld
  })
  const panel = useInspectorWidth({ setDragging: core.drags.setDragging })
  const side = useSidePanel({
    selected,
    many,
    hasStyle: !!data?.style,
    versionsOpen: versions.sheetOpen && !!versions.versions,
    inst: instance.inst,
    setInst,
    elSel: instance.elSel,
    setElSel,
    setSel,
    panelW: panel.panelW
  })
  const frameWidth = useFrameWidth({ projectId, setError })
  const { frameDrag } = edit
  const pointer = useBoardPointer({
    tool,
    setTool,
    space: holding,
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
    setNote: edit.notes.setNote,
    sketch: edit.sketching.sketch,
    startStroke: edit.sketching.startStroke,
    addFrame: edit.frameActions.addFrame,
    startMove: frameDrag.startMove,
    startBox: frameDrag.startBox,
    startPan: frameDrag.startPan,
    startNoteDrag: frameDrag.startNoteDrag,
    setHint
  })
  return {
    instance,
    dropTarget,
    componentActions,
    images,
    frameDrop,
    versions,
    editMode,
    panel,
    side,
    frameWidth,
    pointer
  }
}
