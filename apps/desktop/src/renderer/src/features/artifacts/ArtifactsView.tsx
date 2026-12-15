import { BuildDialog } from './components/BuildDialog'
import { BoardError } from './components/BoardError'
import { BoardHint } from './components/BoardHint'
import { ComponentsPanel } from './components/ComponentsPanel'
import { Dock } from './components/Dock'
import { EmptyBoard } from './components/EmptyBoard'
import { Frame } from './components/Frame'
import { FrameBar } from './components/FrameBar'
import { FrameGhost } from './components/FrameGhost'
import { GroupLabels } from './components/GroupLabels'
import { ImagesPanel } from './components/ImagesPanel'
import { Inspector } from './components/Inspector'
import { NotePopover } from './components/NotePopover'
import { PagePicker } from './components/PagePicker'
import { PickedChange } from './components/PickedChange'
import { SelectionBar } from './components/SelectionBar'
import { SelectionBox } from './components/SelectionBox'
import { SketchBars } from './components/SketchBars'
import { SyncPills } from './components/SyncPills'
import { TextEditsBar } from './components/TextEditsBar'
import { UndoBar } from './components/UndoBar'
import { VersionStepper } from './components/VersionStepper'
import { VersionsSheet } from './components/VersionsSheet'
import { useAskAi } from './hooks/useAskAi'
import { useAutoFit } from './hooks/useAutoFit'
import { useBoardPage } from './hooks/useBoardPage'
import { useBoardPointer } from './hooks/useBoardPointer'
import { useBoardView } from './hooks/useBoardView'
import { useBuild } from './hooks/useBuild'
import { useChatLink } from './hooks/useChatLink'
import { useComponentActions } from './hooks/useComponentActions'
import { useCutPaste } from './hooks/useCutPaste'
import { useDeleteKey } from './hooks/useDeleteKey'
import { useDragState } from './hooks/useDragState'
import { useDropTarget } from './hooks/useDropTarget'
import { useFrameActions } from './hooks/useFrameActions'
import { useFrameBridge } from './hooks/useFrameBridge'
import { useFrameDrag } from './hooks/useFrameDrag'
import { useFrameDrop } from './hooks/useFrameDrop'
import { useFrameEditMode } from './hooks/useFrameEditMode'
import { useFrameHeights } from './hooks/useFrameHeights'
import { useFrameMessages } from './hooks/useFrameMessages'
import { useFramePictures } from './hooks/useFramePictures'
import { useFrameRequests } from './hooks/useFrameRequests'
import { useFrameVersions } from './hooks/useFrameVersions'
import { useFrameWidth } from './hooks/useFrameWidth'
import { useImages } from './hooks/useImages'
import { useInspectorWidth } from './hooks/useInspectorWidth'
import { useInstance } from './hooks/useInstance'
import { useLookingAt } from './hooks/useLookingAt'
import { useNotes } from './hooks/useNotes'
import { useNotices } from './hooks/useNotices'
import { usePageActions } from './hooks/usePageActions'
import { usePickedChange } from './hooks/usePickedChange'
import { useSelection } from './hooks/useSelection'
import { useShownFrames } from './hooks/useShownFrames'
import { useSidePanel } from './hooks/useSidePanel'
import { useSiteSync } from './hooks/useSiteSync'
import { useSketch } from './hooks/useSketch'
import { useSketchDesign } from './hooks/useSketchDesign'
import { useTextEdits } from './hooks/useTextEdits'
import { useTidy } from './hooks/useTidy'
import { useToolShortcuts } from './hooks/useToolShortcuts'
import { useTools } from './hooks/useTools'
import { useUndo } from './hooks/useUndo'
import { groupLabels, noteNumbers } from './lib/board-marks'

// Artifacts: a board where the AI sketches frames (standalone pages) to try ideas before
// anything is built. Frames come from the chat in Artifacts mode; the person moves them,
// pins notes (animations, rules, comments) and presses Build this on the one they want.
// The site doesn't change until then. Frame files live in .forge/artifacts (main process).

/** The Artifacts board: pages, frames, the dock, the inspector, and Build this. */
export function ArtifactsView({
  projectId,
  active
}: {
  projectId: string
  active: boolean
}): React.JSX.Element {
  const chat = useChatLink(projectId)
  const { setTarget, setDraft, lastStatus } = chat
  const { hint, setHint, error, setError } = useNotices()
  const { data, allFrames, pages, page, setPageSel, showPage, frames } = useBoardPage(
    projectId,
    active
  )
  const components = data?.components ?? []
  const bridge = useFrameBridge({ projectId, data })
  const { frameEls } = bridge
  const { tool, setTool, frameSize, chooseSize, ghost, setGhost, space, setSpace } = useTools()
  const { selIds, setSelIds, sel, setSel, toggleSel } = useSelection()
  const drags = useDragState()
  const { box, moving, dragging, setDragging, noteAt, sizing } = drags
  const { heights, setHeights, saveHeight } = useFrameHeights(projectId)
  const { shown, selected, many } = useShownFrames({
    frames,
    heights,
    moving,
    sizing,
    sel,
    selIds
  })
  const { board, view, setView, viewNow, fit, zoomAt, toBoard, framePoint } = useBoardView({
    shown
  })
  const { pictureOf, draftFor } = useFramePictures({ frameEls, viewNow })
  const { ask, askWith } = useAskAi({ projectId, chat, setError, pictureOf, draftFor })
  const { undo, setUndo, undoTimerRef, restore } = useUndo({ projectId, setError })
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
  const { moveToPage, newPageFor } = pageActions
  const { duplicate, removeFrames, remove, addFrame } = useFrameActions({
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
  useToolShortcuts({ active, setSpace, setTool, setGhost, setSelIds, fit })
  useLookingAt({ active, projectId, page, view, board })
  const { note, setNote, addNote, removeNote, openNote, deleteOpenNote } = useNotes({
    projectId,
    frames,
    view,
    setTool,
    setSel,
    setError
  })
  const frameDrag = useFrameDrag({
    projectId,
    page,
    frames,
    shown,
    heights,
    view,
    setView,
    toBoard,
    setSelIds,
    setError,
    moveToPage,
    openNote,
    ...drags
  })
  const sketching = useSketch({ view, framePoint, frames, shown, setSel })
  const { sketch, setSketch, mark, setMark } = sketching
  const { designFromSketch } = useSketchDesign({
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
  useCutPaste({
    active,
    selIds,
    frames,
    allFrames,
    page,
    view,
    board,
    moveToPage,
    setHint
  })
  const { tidy } = useTidy({ projectId, page, data, fit, setError, setUndo, undoTimerRef })
  useDeleteKey({
    active,
    tool,
    sketch,
    setSketch,
    mark,
    setMark,
    frames,
    selIds,
    remove,
    removeFrames
  })
  const { building, setBuilding, openBuild, onBuilt } = useBuild({
    projectId,
    lastStatus,
    pictureOf
  })
  const siteSync = useSiteSync({ projectId, data, chat, ask, setError })
  const { applyStyle } = siteSync
  const requests = useFrameRequests({ projectId, setTarget, setHint, pictureOf, askWith })
  const { picked, setPicked, askChange } = usePickedChange({
    projectId,
    chat,
    setError,
    draftFor
  })
  const { edits, setEdits, reloads, sendEdits, discardEdits } = useTextEdits({
    projectId,
    chat,
    setError,
    draftFor
  })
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
  const { dropOn, setDropOn, dragOver } = useDropTarget({ hitAt: bridge.hitAt })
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
  const { componentsOpen, setComponentsOpen, onComponentsPage } = componentActions
  const images = useImages({
    projectId,
    active,
    setDropOn,
    hitAt: bridge.hitAt,
    pictureOf,
    askWith
  })
  const { imagesOpen, setImagesOpen, assets, assetInto } = images
  const frameDrop = useFrameDrop({
    framePoint,
    dragOver,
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
  const { live, tell } = useFrameEditMode({ frameEls, tool, space, sel })
  useFrameMessages({
    projectId,
    sel,
    frameEls,
    liveHtml: bridge.liveHtml,
    hits: bridge.hits,
    setHeights,
    saveHeight,
    pictureOf,
    setTarget,
    setHint,
    setInst,
    setElSel,
    setPicked,
    setEdits,
    board,
    viewNow,
    zoomAt,
    setView,
    setSpace
  })
  const panel = useInspectorWidth({ setDragging })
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
  const { setWidth } = useFrameWidth({ projectId, setError })
  const pointer = useBoardPointer({
    tool,
    setTool,
    space,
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
    startStroke: sketching.startStroke,
    addFrame,
    startMove: frameDrag.startMove,
    startBox: frameDrag.startBox,
    startPan: frameDrag.startPan,
    startNoteDrag: frameDrag.startNoteDrag,
    setHint
  })

  const k = 1 / view.z
  const cursor =
    space || tool === 'hand'
      ? 'grab'
      : tool === 'note' || tool === 'frame' || tool === 'draw'
        ? 'crosshair'
        : 'default'
  const movingFrames = Object.keys(moving).length > 0
  const oneBar = !!selected && many.length <= 1 && !moving[selected.id] && !box
  const manyBar = many.length > 1 && !box && !many.some((f) => moving[f.id])
  const noteNums = noteNumbers(shown)

  return (
    <div className="relative h-full min-h-0 overflow-hidden bg-ink">
      <div
        ref={board}
        data-testid="board"
        className="absolute inset-0 overflow-hidden select-none"
        style={{
          cursor,
          // The design's dot grid, moving with the board.
          backgroundImage:
            'radial-gradient(color-mix(in srgb, var(--paper) 9%, transparent) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
          backgroundPosition: `${view.x}px ${view.y}px`
        }}
        onMouseDown={pointer.onBoardDown}
        onMouseMove={(e) => tool === 'frame' && setGhost(toBoard(e))}
        onMouseLeave={() => setGhost(null)}
      >
        <div
          data-world
          className="absolute top-0 left-0 origin-top-left"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
        >
          <GroupLabels labels={groupLabels(shown)} k={k} />
          {shown.map((f) => (
            <Frame
              key={f.id}
              f={f}
              base={data ? data.base : null}
              isSelected={selIds.includes(f.id)}
              isLive={f.id === sel && live}
              showHandles={selIds.length === 1 && sel === f.id && tool === 'select'}
              z={view.z}
              k={k}
              reload={reloads[f.id] ?? 0}
              dropOn={dropOn}
              sizing={sizing}
              noteAt={noteAt}
              noteNums={noteNums}
              dragging={dragging}
              setFrameEl={bridge.setFrameEl}
              tell={tell}
              sketching={sketching}
              pointer={pointer}
              frameDrop={frameDrop}
              frameDrag={frameDrag}
            />
          ))}
        </div>

        {tool === 'frame' && ghost && (
          <FrameGhost ghost={ghost} view={view} frameSize={frameSize} />
        )}

        {!frames.length && data && (allFrames.length === 0 || onComponentsPage) && (
          <EmptyBoard
            hasFrames={!!allFrames.length}
            pageName={pages.find((p) => p.id === page)?.name}
            onComponentsPage={onComponentsPage}
            onRebuild={() => void siteSync.rebuildComponents()}
            onExample={(t) => {
              setTarget(projectId, 'artifacts')
              setDraft(t)
            }}
          />
        )}

        {allFrames.length > 0 && (
          <PagePicker
            pages={pages}
            page={page}
            showPage={showPage}
            pageActions={pageActions}
            movingFrames={movingFrames}
          />
        )}
        {data && (
          <SyncPills
            data={data}
            components={components}
            shift={side.shift}
            matchStyle={siteSync.matchStyle}
            applyStyle={applyStyle}
            rebuildComponents={() => void siteSync.rebuildComponents()}
            applyComponents={siteSync.applyComponents}
          />
        )}
        {box && <SelectionBox box={box} view={view} />}

        {selected && !moving[selected.id] && versions.step && (
          <VersionStepper
            selected={selected}
            view={view}
            step={versions.step}
            onStep={(at) => void versions.stepTo(selected.id, at)}
            onOpen={() => versions.setSheetOpen(!versions.sheetOpen)}
          />
        )}

        {oneBar && selected && (
          <FrameBar
            selected={selected}
            shift={side.shift}
            pages={pages}
            page={page}
            styleChanges={data?.styleChanges.length ?? 0}
            hasVersions={!!versions.step}
            applyStyle={applyStyle}
            openBuild={openBuild}
            askAbout={requests.askAbout}
            makeSizes={requests.makeSizes}
            setWidth={setWidth}
            moveToPage={moveToPage}
            newPageFor={newPageFor}
            duplicate={duplicate}
            remove={remove}
            onVersions={() => versions.setSheetOpen(true)}
            onDetails={side.openDetails}
          />
        )}
        {manyBar && (
          <SelectionBar
            many={many}
            shift={side.shift}
            pages={pages}
            page={page}
            mixWhat={requests.mixWhat}
            setMixWhat={requests.setMixWhat}
            mix={requests.mix}
            openBuild={openBuild}
            moveToPage={moveToPage}
            newPageFor={newPageFor}
            removeFrames={removeFrames}
            onDetails={side.openDetails}
          />
        )}

        {hint && <BoardHint text={hint} raised={oneBar || manyBar} />}
        {undo && (
          <UndoBar label={undo.label} raised={oneBar || manyBar} onUndo={() => void restore()} />
        )}
        {picked && (
          <PickedChange
            picked={picked}
            shown={shown}
            view={view}
            onCancel={() => setPicked(null)}
            onSend={(t) => void askChange(picked, t)}
          />
        )}

        <SketchBars
          tool={tool}
          sketching={sketching}
          shown={shown}
          onDiscard={() => {
            setSketch(null)
            setTool('select')
          }}
          onDesign={() => void designFromSketch()}
        />

        {edits.length > 0 && (
          <TextEditsBar
            count={edits.length}
            onSend={() => void sendEdits()}
            onDiscard={discardEdits}
          />
        )}

        {note && (
          <NotePopover
            key={`${note.frame}-${note.note?.id ?? `${note.x},${note.y}`}`}
            left={note.left}
            top={note.top}
            note={note.note}
            onCancel={() => setNote(null)}
            onDelete={deleteOpenNote}
            onAdd={(kind, text) => void addNote(kind, text)}
          />
        )}

        {imagesOpen && (
          <ImagesPanel
            assets={assets}
            base={data?.base ?? ''}
            selected={selected}
            onClose={() => setImagesOpen(false)}
            assetInto={assetInto}
          />
        )}
        {componentsOpen && (
          <ComponentsPanel
            components={components}
            onClose={() => setComponentsOpen(false)}
            onUse={(c) => void componentActions.componentInto(c)}
            onGoTo={componentActions.goToComponent}
            onRebuild={() => void siteSync.rebuildComponents()}
            selectedName={selected && !selected.id.startsWith('cmp-') ? selected.name : null}
          />
        )}
        {allFrames.length > 0 && (
          <Dock
            tool={tool}
            setTool={setTool}
            zoom={view.z}
            shift={side.shift}
            onZoomIn={() => zoomAt(1.25)}
            onZoomOut={() => zoomAt(0.8)}
            onFit={() => fit()}
            onTidy={page === 'components' ? undefined : () => void tidy()}
            frameSize={frameSize}
            onFrameSize={chooseSize}
            imagesOpen={imagesOpen}
            onImages={() => setImagesOpen((o) => !o)}
            componentsOpen={componentsOpen}
            onComponents={() => setComponentsOpen((o) => !o)}
          />
        )}
        {error && <BoardError text={error} onDismiss={() => setError(null)} />}

        {/* Down the right side: the selected frame's versions, or the selection's details. */}
        {side.showVersions && selected && versions.versions && (
          <VersionsSheet
            frame={selected}
            base={data?.base ?? ''}
            versions={versions.versions}
            current={versions.current}
            onShow={(at) => void versions.stepTo(selected.id, at)}
            onClose={() => versions.setSheetOpen(false)}
          />
        )}
        {side.showDetails && (
          <Inspector
            projectId={projectId}
            data={data}
            selected={selected}
            many={many}
            pages={pages}
            page={page}
            components={components}
            instance={instance}
            images={images}
            panel={panel}
            pageActions={pageActions}
            goToComponent={componentActions.goToComponent}
            applyStyle={applyStyle}
            styleVarLive={bridge.styleVarLive}
            toggleSel={toggleSel}
            openBuild={openBuild}
            removeNote={removeNote}
            onClose={side.closeDetails}
          />
        )}
      </div>

      {building && (
        <BuildDialog
          projectId={projectId}
          ids={building.ids}
          image={building.image}
          frames={frames}
          base={data?.base ?? ''}
          onClose={() => setBuilding(null)}
          styleChanges={data?.styleChanges.length ?? 0}
          components={data?.components ?? []}
          onStarted={(ids, withStyle) => {
            onBuilt(ids)
            if (withStyle) siteSync.styleSyncing()
            setBuilding(null)
          }}
        />
      )}
    </div>
  )
}
