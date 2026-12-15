import { Plus } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Separator } from '@renderer/components/ui/separator'
import { pickCountText } from '@renderer/features/preview/lib/preview-text'

/** The Select tool's bar over the preview: how many are picked, Clear, Cancel, Attach. */
export function PickBar({ picked }: { picked: number }): React.JSX.Element {
  return (
    <div className="absolute bottom-[14px] left-1/2 z-[11] flex -translate-x-1/2 items-center gap-[2px] rounded-[12px] border border-line bg-ink-2 p-1 pl-3 text-[13px] whitespace-nowrap text-paper shadow-[0_16px_40px_-14px_var(--shade)]">
      <span className="text-text-muted">{pickCountText(picked)}</span>
      <Separator
        orientation="vertical"
        className="mx-1 h-[18px] bg-line data-[orientation=vertical]:h-[18px]"
      />
      <Button
        variant="ghost"
        size="sm"
        tabIndex={-1}
        className="h-[30px] px-2 text-[13px] text-text-muted"
      >
        Clear
      </Button>
      <Button
        variant="ghost"
        size="sm"
        tabIndex={-1}
        className="h-[30px] px-2 text-[13px] text-text-muted"
      >
        Cancel
      </Button>
      <Button size="sm" tabIndex={-1} className="h-[30px] px-3 text-[13px]" data-tour="pick-attach">
        <Plus className="size-3.5" /> Attach to message
      </Button>
    </div>
  )
}
