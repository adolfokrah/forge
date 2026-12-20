import { ArrowUp, CaretDown, Plus, Shield } from '@phosphor-icons/react'

/** The chat box as a still: a message typed, Opus 5.5 · Medium, Always ask and Send. 367 wide. */
export function StillComposer({
  text,
  className = ''
}: {
  text: string
  className?: string
}): React.JSX.Element {
  return (
    <div
      className={`w-[367px] rounded-[16px] border border-(--am-line-strong) bg-(--am-ink-2) px-[13px] pt-[17px] pb-[9px] ${className}`}
    >
      <p className="px-0.5 text-[14.5px] leading-[1.5]">{text}</p>
      <div className="mt-[18px] flex items-center gap-[8px] text-[13.5px] whitespace-nowrap text-(--am-muted)">
        <Plus className="mx-[5px] size-[15px] flex-none" />
        <span className="flex items-center gap-[6px]">
          <img src="/ai/claude-code-tile.svg" alt="" className="size-[15px] rounded-[4px]" />
          Opus 5.5<span className="text-(--am-faint)"> · Medium</span>
          <CaretDown className="size-[10px] text-(--am-faint)" />
        </span>
        <span className="flex-1" />
        <span className="flex items-center gap-[6px]">
          <Shield className="size-[14px]" />
          Always ask
          <CaretDown className="size-[10px] text-(--am-faint)" />
        </span>
        <span className="h-4 w-px bg-(--am-line-strong)" />
        <span className="grid size-[26px] place-items-center rounded-full bg-(--am-paper) text-(--am-ink)">
          <ArrowUp className="size-[14px]" weight="bold" />
        </span>
      </div>
    </div>
  )
}
