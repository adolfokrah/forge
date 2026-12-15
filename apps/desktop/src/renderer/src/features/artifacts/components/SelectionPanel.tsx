import type { ArtifactFrame, Artifacts } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import { SIZE_LABEL } from '../lib/constants'
import { MovePicker } from './MovePicker'

/** The inspector for several selected frames: the list, Build these, Move to. */
export function SelectionPanel({
  many,
  pages,
  page,
  toggleSel,
  openBuild,
  moveToPage,
  newPageFor
}: {
  many: ArtifactFrame[]
  pages: Artifacts['pages']
  page: string
  toggleSel: (id: string) => void
  openBuild: (ids: string[]) => Promise<void>
  moveToPage: (ids: string[], to: string) => Promise<void>
  newPageFor: () => Promise<string | null>
}): React.JSX.Element {
  return (
    <>
      <h3>
        <Icon name="layout" />
        {many.length} frames selected
      </h3>
      <div className="art-notes">
        {many.map((f) => (
          <div key={f.id} className="art-note-item">
            <Icon name={f.size === 'phone' ? 'device-mobile' : 'browser'} size={12} />
            <span className="grow">
              {f.name}
              <small>{SIZE_LABEL[f.size]}</small>
            </span>
            <button
              type="button"
              className="icon-btn"
              title="Leave out"
              onClick={() => toggleSel(f.id)}
            >
              <Icon name="close" size={12} />
            </button>
          </div>
        ))}
      </div>
      <Button onClick={() => void openBuild(many.map((f) => f.id))}>
        <Icon name="rocket" size={14} /> Build these into my site
      </Button>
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
      <div className="muted small">
        Shift-click a frame to add it or leave it out. The AI builds them together, with their
        notes. To move them to another page: Move to, drag them onto a page in the list, or ⌘X here
        and ⌘V there.
      </div>
    </>
  )
}
