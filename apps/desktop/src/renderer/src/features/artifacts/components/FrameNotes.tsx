import type { ArtifactFrame } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { KIND } from '../lib/constants'

/** The selected frame's notes for the AI, each with Remove. */
export function FrameNotes({
  selected,
  removeNote
}: {
  selected: ArtifactFrame
  removeNote: (f: ArtifactFrame, id: string) => void
}): React.JSX.Element {
  return (
    <div>
      <div className="section-label">Notes for the AI</div>
      {selected.notes.length ? (
        <div className="art-notes">
          {selected.notes.map((n) => (
            <div key={n.id} className="art-note-item">
              <span className={cn('dot', `kind-${n.kind}`)}>
                <Icon name={KIND[n.kind].icon} size={11} />
              </span>
              <span className="grow">
                {n.text}
                <small>{KIND[n.kind].label}</small>
              </span>
              <button
                type="button"
                className="icon-btn"
                title="Remove note"
                onClick={() => removeNote(selected, n.id)}
              >
                <Icon name="close" size={12} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="muted small">
          None yet. Pick the note tool in the dock, then click where something should move, what a
          form should check, or anything else.
        </div>
      )}
    </div>
  )
}
