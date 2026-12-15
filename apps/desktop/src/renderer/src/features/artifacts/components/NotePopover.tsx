import type { ArtifactNote, ArtifactNoteKind } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { Popover, PopoverAnchor, PopoverContent } from '@renderer/components/ui/popover'
import { Textarea } from '@renderer/components/ui/textarea'
import { useNotePopover } from '../hooks/useNotePopover'
import { NoteKindMenu } from './NoteKindMenu'

/** A note for the AI, pinned to a spot on a frame: written new, or opened to change or delete it. */
export function NotePopover({
  left,
  top,
  note,
  onCancel,
  onDelete,
  onAdd
}: {
  left: number
  top: number
  /** The note opened, or none for a new one. */
  note?: ArtifactNote
  onCancel: () => void
  onDelete: () => void
  onAdd: (kind: ArtifactNoteKind, text: string) => void
}): React.JSX.Element {
  const { kind, setKind, text, setText } = useNotePopover(note)
  return (
    <Popover open onOpenChange={(open) => !open && onCancel()}>
      <PopoverAnchor className="absolute size-0" style={{ left, top }} />
      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={0}
        aria-label="Note for the AI"
        className="w-[250px] rounded-[11px] p-2.5 text-[13px] shadow-[0_20px_50px_-16px_var(--shade)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mb-1.5 flex items-center">
          <b className="font-medium">Note for the AI</b>
          <NoteKindMenu kind={kind} setKind={setKind} setText={setText} />
        </div>
        <Textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          placeholder="How should this move, what should it check, or anything else the AI should know"
          className="min-h-[52px] rounded-[7px] border-text-faint bg-ink px-[9px] py-[7px] text-[13px] leading-[1.45] text-paper shadow-none placeholder:text-text-faint focus-visible:border-text-faint focus-visible:ring-0 md:text-[13px] dark:bg-ink"
        />
        <small className="mt-1.5 block text-[12px] text-text-faint">
          Pinned to this spot. The AI gets it when you build.
        </small>
        <div className="mt-2 flex justify-end gap-1.5">
          <Button
            variant="ghost"
            className="h-auto rounded-[6px] px-[9px] py-[3px] text-[13px] font-normal"
            onClick={note ? onDelete : onCancel}
          >
            {note ? 'Delete' : 'Cancel'}
          </Button>
          <Button
            className="h-auto rounded-[6px] px-[9px] py-[3px] text-[13px] font-medium"
            disabled={!text.trim()}
            onClick={() => onAdd(kind, text)}
          >
            Pin note
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
