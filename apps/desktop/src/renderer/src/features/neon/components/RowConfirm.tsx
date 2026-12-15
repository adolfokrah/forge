import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { ROW_ACTION } from '@renderer/features/database/lib/classes'

/** A row's second step before deleting or removing (frames: .conf): the word, and × to keep it. */
export function RowConfirm({
  label,
  keepTitle,
  onConfirm,
  onKeep
}: {
  label: string
  keepTitle: string
  onConfirm: () => void
  onKeep: () => void
}): React.JSX.Element {
  return (
    <span className="flex items-center justify-end gap-[6px]">
      <Button
        variant="outline"
        size="xs"
        className="h-auto rounded-[6px] bg-ink-3 px-[9px] py-[2px] text-[11.5px] font-medium"
        onClick={onConfirm}
      >
        {label}
      </Button>
      <Button variant="ghost" size="icon" title={keepTitle} className={ROW_ACTION} onClick={onKeep}>
        <Icon name="close" />
      </Button>
    </span>
  )
}
