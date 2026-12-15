import type { ArtifactFrame, Artifacts } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import type { View } from '../types'
import { MovePicker } from './MovePicker'

/** The toolbar over several selected frames: build them, mix them, move them, delete them. */
export function SelectionActions({
  many,
  view,
  pages,
  page,
  mixWhat,
  setMixWhat,
  mix,
  openBuild,
  moveToPage,
  newPageFor,
  removeFrames
}: {
  many: ArtifactFrame[]
  view: View
  pages: Artifacts['pages']
  page: string
  mixWhat: string
  setMixWhat: (text: string) => void
  mix: (list: ArtifactFrame[]) => void
  openBuild: (ids: string[]) => Promise<void>
  moveToPage: (ids: string[], to: string) => Promise<void>
  newPageFor: () => Promise<string | null>
  removeFrames: (list: ArtifactFrame[], label: string) => Promise<void>
}): React.JSX.Element {
  return (
    <div
      className="art-actions"
      style={{
        left: Math.max(8, view.x + Math.max(...many.map((f) => f.x + f.w)) * view.z),
        top: Math.max(8, view.y + Math.min(...many.map((f) => f.y)) * view.z - 34)
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <Button onClick={() => void openBuild(many.map((f) => f.id))}>
        <Icon name="rocket" size={14} /> Build {many.length} frames
      </Button>
      <span className="sep" />
      <input
        className="input art-mix"
        placeholder="Mix: e.g. this layout with that one's colours"
        value={mixWhat}
        onChange={(e) => setMixWhat(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation()
          if (e.key === 'Enter') mix(many)
        }}
      />
      <Button variant="secondary" onClick={() => mix(many)}>
        <Icon name="git-merge" size={14} /> Mix
      </Button>
      <span className="sep" />
      <MovePicker
        pages={pages}
        page={page}
        onMove={(to) =>
          moveToPage(
            many.map((f) => f.id),
            to
          )
        }
        onNew={newPageFor}
      />
      <button
        type="button"
        className="icon-btn"
        title="Delete these frames (Delete key)"
        onClick={() => void removeFrames(many, `Deleted ${many.length} frames`)}
      >
        <Icon name="trash" />
      </button>
    </div>
  )
}
