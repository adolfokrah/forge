import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { TableCell, TableRow } from '@renderer/components/ui/table'
import { BODY_ROW, CELL, FIELD_INPUT } from '../../lib/classes'

/** A secret being changed: its new value, saved or let go. */
export function SecretEditRow({
  name,
  draft,
  setDraft,
  onSave,
  onCancel
}: {
  name: string
  draft: string
  setDraft: (draft: string) => void
  onSave: (e: React.FormEvent) => Promise<void>
  onCancel: () => void
}): React.JSX.Element {
  return (
    <TableRow className={BODY_ROW}>
      <TableCell colSpan={4} className={CELL}>
        <form className="flex items-center gap-2" onSubmit={(e) => void onSave(e)}>
          <span className="w-[30%] shrink-0 font-mono text-[12.5px] break-all">{name}</span>
          <Input
            autoFocus
            aria-label={`New value for ${name}`}
            className={`${FIELD_INPUT} h-8 flex-1 font-mono`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <Button type="submit" size="sm">
            Save
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
        </form>
      </TableCell>
    </TableRow>
  )
}
