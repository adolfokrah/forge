import type { ArtifactNoteKind } from '@shared/models'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { KIND, MOTIONS } from '../lib/constants'
import { useNotePopover } from '../hooks/useNotePopover'

/* ---------- pinning a note ---------- */

/** Pins a note for the AI to a spot on a frame: an animation, a rule or a comment. */
export function NotePopover({
  left,
  top,
  onCancel,
  onAdd
}: {
  left: number
  top: number
  onCancel: () => void
  onAdd: (kind: ArtifactNoteKind, text: string) => void
}): React.JSX.Element {
  const { kind, setKind, text, setText } = useNotePopover()
  return (
    <div className="art-pop" style={{ left, top }} onMouseDown={(e) => e.stopPropagation()}>
      <div className="kinds">
        {(Object.keys(KIND) as ArtifactNoteKind[]).map((k) => (
          <button
            key={k}
            type="button"
            className={cn(k === kind && `on kind-${k}`)}
            onClick={() => setKind(k)}
          >
            <Icon name={KIND[k].icon} size={12} />
            {KIND[k].label}
          </button>
        ))}
      </div>
      {kind === 'animation' && (
        <div className="art-motions">
          {MOTIONS.map((m) => (
            <button key={m} type="button" onClick={() => setText(m)}>
              {m.split(':')[0].replace(/ as it.*| with .*| when .*| continuously.*/, '')}
            </button>
          ))}
        </div>
      )}
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="How should this move, what should it check, or anything else the AI should know"
      />
      <small>Pinned to this spot. The AI gets it when you build.</small>
      <div className="art-row">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button disabled={!text.trim()} onClick={() => onAdd(kind, text)}>
          Add note
        </Button>
      </div>
    </div>
  )
}
