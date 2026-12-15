import { groupLabels, noteNumbers } from '../lib/board-marks'
import type { ArtifactsBoard } from '../hooks/useArtifactsBoard'
import { Frame } from './Frame'
import { GroupLabels } from './GroupLabels'

/** The board's world, panned and zoomed: group labels and the page's frames. */
export function BoardWorld({ b }: { b: ArtifactsBoard }): React.JSX.Element {
  const { core, edit, parts } = b
  const { data } = core.boardPage
  const { shown } = core.shownFrames
  const { selIds, sel } = core.selection
  const { tool } = core.tools
  const { view } = core.boardView
  const { dragging, sizing, noteAt } = core.drags
  const k = 1 / view.z
  const noteNums = noteNumbers(shown)
  return (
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
          isLive={f.id === sel && parts.editMode.live}
          showHandles={selIds.length === 1 && sel === f.id && tool === 'select'}
          z={view.z}
          k={k}
          reload={edit.textEdits.reloads[f.id] ?? 0}
          dropOn={parts.dropTarget.dropOn}
          sizing={sizing}
          noteAt={noteAt}
          noteNums={noteNums}
          dragging={dragging}
          setFrameEl={core.bridge.setFrameEl}
          tell={parts.editMode.tell}
          sketching={edit.sketching}
          pointer={parts.pointer}
          frameDrop={parts.frameDrop}
          frameDrag={edit.frameDrag}
        />
      ))}
    </div>
  )
}
