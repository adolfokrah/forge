import { selectionBar } from '../lib/board-state'
import type { ArtifactsBoard } from '../hooks/useArtifactsBoard'
import { FrameBar } from './FrameBar'
import { SelectionBar } from './SelectionBar'
import { VersionStepper } from './VersionStepper'

/** What the selection shows: the version stepper on the frame, and the bar at the bottom. */
export function BoardSelection({ b }: { b: ArtifactsBoard }): React.JSX.Element {
  const { core, edit, parts } = b
  const { selected, many } = core.shownFrames
  const { pages, page, data } = core.boardPage
  const { moving, box } = core.drags
  const { versions, side } = parts
  const { pageActions, frameActions, requests } = edit
  const { openBuild } = edit.build
  const bar = selectionBar(selected, many, moving, box)
  return (
    <>
      {selected && !moving[selected.id] && versions.step && (
        <VersionStepper
          selected={selected}
          view={core.boardView.view}
          step={versions.step}
          onStep={(at) => void versions.stepTo(selected.id, at)}
          onOpen={() => versions.setSheetOpen(!versions.sheetOpen)}
        />
      )}
      {bar === 'one' && selected && (
        <FrameBar
          selected={selected}
          view={core.boardView.view}
          pages={pages}
          page={page}
          styleChanges={data?.styleChanges.length ?? 0}
          hasVersions={!!versions.step}
          applyStyle={edit.siteSync.applyStyle}
          openBuild={openBuild}
          askAbout={requests.askAbout}
          makeSizes={requests.makeSizes}
          setWidth={parts.frameWidth.setWidth}
          moveToPage={pageActions.moveToPage}
          newPageFor={pageActions.newPageFor}
          duplicate={frameActions.duplicate}
          remove={frameActions.remove}
          onVersions={() => versions.setSheetOpen(true)}
          onDetails={side.openDetails}
        />
      )}
      {bar === 'many' && (
        <SelectionBar
          many={many}
          shift={side.shift}
          pages={pages}
          page={page}
          mixWhat={requests.mixWhat}
          setMixWhat={requests.setMixWhat}
          mix={requests.mix}
          openBuild={openBuild}
          moveToPage={pageActions.moveToPage}
          newPageFor={pageActions.newPageFor}
          removeFrames={frameActions.removeFrames}
          onDetails={side.openDetails}
        />
      )}
    </>
  )
}
