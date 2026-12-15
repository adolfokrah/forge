import { X } from 'lucide-react'
import type { ArtifactFrame } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { PANEL_LABEL, PANEL_NOTE } from '../lib/classes'
import { KIND } from '../lib/constants'

/** The selected frame's notes for the AI, numbered like their pins, each with Remove. */
export function FrameNotes({
  selected,
  removeNote
}: {
  selected: ArtifactFrame
  removeNote: (f: ArtifactFrame, id: string) => void
}): React.JSX.Element {
  return (
    <div>
      <div className={PANEL_LABEL}>Notes for the AI</div>
      {selected.notes.length ? (
        <div className="flex flex-col gap-1">
          {selected.notes.map((n, i) => (
            <div
              key={n.id}
              className="flex items-start gap-2 rounded-[8px] bg-ink-3 p-2 text-[13px]"
            >
              <span className="mt-px grid size-4 shrink-0 place-items-center rounded-[50%_50%_50%_3px] bg-paper text-[10px] font-semibold text-ink">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 leading-[1.45]">
                {n.text}
                <small className="block text-[12px] text-text-faint">{KIND[n.kind].label}</small>
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                className="size-5 text-text-faint"
                title="Remove note"
                onClick={() => removeNote(selected, n.id)}
              >
                <X className="size-[14px]" strokeWidth={1.8} />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className={PANEL_NOTE}>
          None yet. Pick the note tool in the dock, then click where something should move, what a
          form should check, or anything else.
        </p>
      )}
    </div>
  )
}
