import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { BuildDialog } from './components/BuildDialog'
import { ComponentsPanel } from './components/ComponentsPanel'
import { Dock } from './components/Dock'
import { EmptyBoard } from './components/EmptyBoard'
import { Frame } from './components/Frame'
import { FrameActions } from './components/FrameActions'
import { VersionStepper } from './components/VersionStepper'
import { VersionsSheet } from './components/VersionsSheet'
import { FrameGhost } from './components/FrameGhost'
import { ImagesPanel } from './components/ImagesPanel'
import { Inspector } from './components/Inspector'
import { PickedChange } from './components/PickedChange'
import { NotePopover } from './components/NotePopover'
import { PagesSidebar } from './components/PagesSidebar'
import { SelectionActions } from './components/SelectionActions'
import { SelectionBox } from './components/SelectionBox'
import { SketchBars } from './components/SketchBars'
import { SyncPills } from './components/SyncPills'
import { TextEditsBar } from './components/TextEditsBar'
import { UndoBar } from './components/UndoBar'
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
import { useImages } from './hooks/useImages'
import { useInspectorWidth } from './hooks/useInspectorWidth'
import { useInstance } from './hooks/useInstance'
import { useLookingAt } from './hooks/useLookingAt'
import { useNotes } from './hooks/useNotes'
import { useNotices } from './hooks/useNotices'
import { usePageActions } from './hooks/usePageActions'
import { usePageListLayout } from './hooks/usePageListLayout'
import { usePickedChange } from './hooks/usePickedChange'
import { useSelection } from './hooks/useSelection'
import { useShownFrames } from './hooks/useShownFrames'
import { useSiteSync } from './hooks/useSiteSync'
import { useSketch } from './hooks/useSketch'
import { useSketchDesign } from './hooks/useSketchDesign'
import { useTextEdits } from './hooks/useTextEdits'
import { useTidy } from './hooks/useTidy'
import { useToolShortcuts } from './hooks/useToolShortcuts'
import { useTools } from './hooks/useTools'
import { useUndo } from './hooks/useUndo'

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
  const { note, setNote, addNote, removeNote } = useNotes({
    projectId,
    frames,
    setTool,
    setSel,
    setError
  })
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
  const pageList = usePageListLayout()
  const { pagesW, pagesOpen } = pageList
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

  return (
    <div
      className={cn(
        'art',
        (selected || many.length > 1) && 'with-panel',
        allFrames.length > 0 && pagesOpen && 'with-pages'
      )}
      style={
        { '--panel-w': `${panel.panelW}px`, '--pages-w': `${pagesW}px` } as React.CSSProperties
      }
    >
      {allFrames.length > 0 && (
        <PagesSidebar
          pages={pages}
          page={page}
          showPage={showPage}
          pageActions={pageActions}
          layout={pageList}
        />
      )}
      <div
        ref={board}
        className={cn('art-board', dragging && 'dragging')}
        style={{ cursor }}
        onMouseDown={pointer.onBoardDown}
        onMouseMove={(e) => tool === 'frame' && setGhost(toBoard(e))}
        onMouseLeave={() => setGhost(null)}
      >
        <div
          className="art-world"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})` }}
        >
          {shown.map((f) => (
            <Frame
              key={f.id}
              f={f}
              base={data ? data.base : null}
              isSelected={selIds.includes(f.id)}
              isOnly={f.id === sel}
              isLive={f.id === sel && live}
              showHandles={selIds.length === 1 && sel === f.id && tool === 'select'}
              z={view.z}
              k={k}
              reload={reloads[f.id] ?? 0}
              dropOn={dropOn}
              sizing={sizing}
              noteAt={noteAt}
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

        <span className="art-note">
          <Icon name="lock" size={12} /> Sketches only · your site is unchanged
        </span>
        {data && (
          <SyncPills
            data={data}
            components={components}
            matchStyle={siteSync.matchStyle}
            applyStyle={applyStyle}
            rebuildComponents={() => void siteSync.rebuildComponents()}
            applyComponents={siteSync.applyComponents}
          />
        )}
        {box && <SelectionBox box={box} view={view} />}

        {many.length > 1 && !box && !many.some((f) => moving[f.id]) && (
          <SelectionActions
            many={many}
            view={view}
            pages={pages}
            page={page}
            mixWhat={requests.mixWhat}
            setMixWhat={requests.setMixWhat}
            mix={requests.mix}
            openBuild={openBuild}
            moveToPage={moveToPage}
            newPageFor={newPageFor}
            removeFrames={removeFrames}
          />
        )}

        {selected && !moving[selected.id] && versions.step && (
          <VersionStepper
            selected={selected}
            view={view}
            step={versions.step}
            onStep={(at) => void versions.stepTo(selected.id, at)}
            onOpen={() => versions.setSheetOpen(!versions.sheetOpen)}
          />
        )}

        {selected && !moving[selected.id] && (
          <FrameActions
            selected={selected}
            view={view}
            pages={pages}
            page={page}
            styleChanges={data?.styleChanges.length ?? 0}
            applyStyle={applyStyle}
            openBuild={openBuild}
            askAbout={requests.askAbout}
            makeSizes={requests.makeSizes}
            moveToPage={moveToPage}
            newPageFor={newPageFor}
            duplicate={duplicate}
            remove={remove}
          />
        )}

        {hint && <div className="art-hint">{hint}</div>}
        {undo && <UndoBar label={undo.label} onUndo={() => void restore()} />}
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
            left={note.left}
            top={note.top}
            onCancel={() => setNote(null)}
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
        {error && (
          <div className="art-error msg-error" onClick={() => setError(null)}>
            {error}
          </div>
        )}
      </div>

      {/* The inspector: only while something is selected; or the selected frame's versions. */}
      {selected && versions.sheetOpen && versions.versions ? (
        <VersionsSheet
          frame={selected}
          base={data?.base ?? ''}
          versions={versions.versions}
          current={versions.current}
          width={panel.panelW}
          onShow={(at) => void versions.stepTo(selected.id, at)}
          onClose={() => versions.setSheetOpen(false)}
        />
      ) : (
        (selected || many.length > 1) && (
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
          />
        )
      )}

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
