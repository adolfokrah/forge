import type { ArtifactFrame, Artifacts } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import { isStyleFrame } from '../lib/frames'
import type { View } from '../types'
import { MovePicker } from './MovePicker'

/** Above the frame's name row (26px, with the version switcher): the row, the toolbar and a gap. */
const ABOVE = 26 + 38 + 10

/** The toolbar over the selected frame: build it (or apply the site style), ask, sizes, move, duplicate, delete. */
export function FrameActions({
  selected,
  view,
  pages,
  page,
  styleChanges,
  applyStyle,
  openBuild,
  askAbout,
  makeSizes,
  moveToPage,
  newPageFor,
  duplicate,
  remove
}: {
  selected: ArtifactFrame
  view: View
  pages: Artifacts['pages']
  page: string
  /** Style changes on the board that aren't on the site yet. */
  styleChanges: number
  applyStyle: () => void
  openBuild: (ids: string[]) => Promise<void>
  askAbout: (f: ArtifactFrame) => void
  makeSizes: (f: ArtifactFrame) => void
  moveToPage: (ids: string[], to: string) => Promise<void>
  newPageFor: () => Promise<string | null>
  duplicate: (f: ArtifactFrame) => Promise<void>
  remove: (f: ArtifactFrame) => Promise<void>
}): React.JSX.Element {
  // Its own row, centred over the frame, so the name row and its version switcher stay clear.
  return (
    <div
      className="art-actions"
      style={{
        left: view.x + (selected.x + selected.w / 2) * view.z,
        top: Math.max(8, view.y + selected.y * view.z - ABOVE),
        transform: 'translateX(-50%)'
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* The Site style frame isn't a page: it applies to the site instead of building. */}
      {isStyleFrame(selected) ? (
        <Button onClick={applyStyle}>
          <Icon name="cloud-upload" size={14} /> Apply to my site
          {styleChanges > 0 && <span className="art-count">{styleChanges}</span>}
        </Button>
      ) : selected.id.startsWith('cmp-') ? null : (
        <Button onClick={() => void openBuild([selected.id])}>
          <Icon name="rocket" size={14} /> Build this
        </Button>
      )}
      {/* A component sheet has no Build: the Components button syncs with the site. */}
      {!selected.id.startsWith('cmp-') && <span className="sep" />}
      <button
        type="button"
        className="icon-btn"
        title="Ask about this frame in the chat"
        onClick={() => askAbout(selected)}
      >
        <Icon name="comment-discussion" />
      </button>
      {!isStyleFrame(selected) && selected.size !== 'phone' && selected.size !== 'tablet' && (
        <button
          type="button"
          className="icon-btn"
          title="Make phone and tablet versions"
          onClick={() => makeSizes(selected)}
        >
          <Icon name="device-mobile" />
        </button>
      )}
      {!isStyleFrame(selected) && !selected.id.startsWith('cmp-') && (
        <MovePicker
          pages={pages}
          page={page}
          onMove={(to) => moveToPage([selected.id], to)}
          onNew={newPageFor}
        />
      )}
      {!isStyleFrame(selected) && (
        <button
          type="button"
          className="icon-btn"
          title="Duplicate"
          onClick={() => void duplicate(selected)}
        >
          <Icon name="copy" />
        </button>
      )}
      <button
        type="button"
        className="icon-btn"
        title="Delete (Delete key)"
        onClick={() => void remove(selected)}
      >
        <Icon name="trash" />
      </button>
    </div>
  )
}
