import { Button } from '@renderer/components/ui/button'
import { Popover, PopoverAnchor, PopoverContent } from '@renderer/components/ui/popover'
import { Textarea } from '@renderer/components/ui/textarea'
import type { Picked } from '../types'
import { useChangePopover } from '../hooks/useChangePopover'

/** Asks for a change to one picked element, in the person's words. A press outside cancels it. */
export function ChangePopover({
  picked,
  left,
  top,
  onCancel,
  onSend
}: {
  picked: Picked
  left: number
  top: number
  onCancel: () => void
  onSend: (text: string) => void
}): React.JSX.Element {
  const { text, setText } = useChangePopover()
  const what = picked.text
    ? `“${picked.text.slice(0, 60)}${picked.text.length > 60 ? '…' : ''}”`
    : `this ${picked.tag}`
  return (
    <Popover open onOpenChange={(open) => !open && onCancel()}>
      <PopoverAnchor className="absolute size-0" style={{ left, top }} />
      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={0}
        className="w-[340px] rounded-[11px] p-2.5 text-[13px] shadow-[0_20px_50px_-16px_var(--shade)]"
      >
        <b className="mb-1.5 block truncate font-medium">Change {what}</b>
        <Textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter' && !e.shiftKey && text.trim()) {
              e.preventDefault()
              onSend(text)
            }
          }}
          placeholder="e.g. make it bigger, rounder corners, say “Order now”"
          className="min-h-[52px] rounded-[7px] border-text-faint bg-ink px-[9px] py-[7px] text-[13px] leading-[1.45] text-paper shadow-none placeholder:text-text-faint focus-visible:border-text-faint focus-visible:ring-0 md:text-[13px] dark:bg-ink"
        />
        <div className="mt-2 flex items-center justify-end gap-1.5">
          <small className="mr-auto text-[12px] text-text-faint">
            Press E to retype highlighted text yourself
          </small>
          <Button
            variant="ghost"
            className="h-auto rounded-[6px] px-[9px] py-[3px] text-[13px] font-normal"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button
            className="h-auto rounded-[6px] px-[9px] py-[3px] text-[13px] font-medium"
            disabled={!text.trim()}
            onClick={() => onSend(text)}
          >
            Send
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
