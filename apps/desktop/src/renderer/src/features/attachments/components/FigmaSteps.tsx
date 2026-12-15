import { CaretRight as ChevronRight } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import {
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@renderer/components/ui/dropdown-menu'
import { cn } from '@renderer/lib/cn'
import { MENU_LABEL, MENU_OPTION, MENU_TILE } from '@renderer/features/chat/lib/classes'

/** "Figma design ›": how to bring in a Figma design, and choosing the .fig file. */
export function FigmaSteps({
  onChoose,
  onPickFiles
}: {
  onChoose: () => void
  onPickFiles: () => void
}): React.JSX.Element {
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className={cn(MENU_OPTION, 'p-[8px] [&>svg:last-child]:hidden')}>
        <span className={MENU_TILE}>
          <Icon name="symbol-color" className="size-[15px]" />
        </span>
        <span className="min-w-0 flex-1">
          Figma design
          <small className="mt-[2px] block text-[12.5px] leading-[1.4] text-text-faint">
            Build screens from a Figma file.
          </small>
        </span>
        <ChevronRight className="size-3 self-center text-text-faint" />
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-[280px] p-[6px]">
        <div className={MENU_LABEL}>Figma design</div>
        <ol className="list-decimal px-[8px] pb-[6px] pl-[26px] text-[13px] leading-[1.5] text-text-muted">
          <li>In Figma, open the file and choose File, Save local copy.</li>
          <li>Choose that .fig file here (or drop it on the message box).</li>
          <li>Pick the screens to build.</li>
        </ol>
        <DropdownMenuItem onSelect={onChoose} className="text-[14px]">
          Choose .fig file…
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onPickFiles} className="text-[13px] text-text-muted">
          Or attach an exported picture instead
        </DropdownMenuItem>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}
