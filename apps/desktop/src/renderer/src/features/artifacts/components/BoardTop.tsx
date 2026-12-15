import type { ArtifactsBoard } from '../hooks/useArtifactsBoard'
import { EmptyBoard } from './EmptyBoard'
import { FrameGhost } from './FrameGhost'
import { PagePicker } from './PagePicker'
import { SelectionBox } from './SelectionBox'
import { SyncPills } from './SyncPills'

/** Over the frames: the page picker, the sync buttons, the new frame's outline, the selection box, an empty page. */
export function BoardTop({ b }: { b: ArtifactsBoard }): React.JSX.Element {
  const { core, edit, parts } = b
  const { projectId, components } = core
  const { data, allFrames, frames, pages, page, showPage } = core.boardPage
  const { tool, ghost, frameSize } = core.tools
  const { view } = core.boardView
  const { box, moving } = core.drags
  const { siteSync } = edit
  const { setTarget, setDraft } = core.chat
  const onComponentsPage = parts.componentActions.onComponentsPage
  return (
    <>
      {tool === 'frame' && ghost && <FrameGhost ghost={ghost} view={view} frameSize={frameSize} />}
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
          pageActions={edit.pageActions}
          movingFrames={Object.keys(moving).length > 0}
        />
      )}
      {data && (
        <SyncPills
          data={data}
          components={components}
          shift={parts.side.shift}
          matchStyle={siteSync.matchStyle}
          applyStyle={siteSync.applyStyle}
          rebuildComponents={() => void siteSync.rebuildComponents()}
          applyComponents={siteSync.applyComponents}
        />
      )}
      {box && <SelectionBox box={box} view={view} />}
    </>
  )
}
