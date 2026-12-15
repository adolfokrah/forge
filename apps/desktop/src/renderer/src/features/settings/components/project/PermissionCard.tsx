import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import type { PermissionLevel } from '@shared/models'
import { Label } from '@renderer/components/ui/label'
import { RadioGroupItem } from '@renderer/components/ui/radio-group'
import { cn } from '@renderer/lib/cn'

/** One permission level as a choice card: its icon, name and what it allows, and a radio. */
export function PermissionCard({
  id,
  label,
  hint,
  icon: LevelIcon
}: {
  id: PermissionLevel
  label: string
  hint: string
  icon: PhosphorIcon
}): React.JSX.Element {
  return (
    <Label
      htmlFor={`permission-${id}`}
      className="group/perm flex cursor-pointer items-start gap-[14px] rounded-[12px] border border-line bg-ink-2 p-4 font-normal has-[[data-state=checked]]:border-paper has-[[data-state=checked]]:bg-ink-3"
    >
      <span
        className={cn(
          'grid size-[34px] shrink-0 place-items-center rounded-[9px] border border-line bg-ink-3 group-has-[[data-state=checked]]/perm:border-transparent group-has-[[data-state=checked]]/perm:bg-paper group-has-[[data-state=checked]]/perm:text-ink',
          id === 'skip' && 'text-text-muted'
        )}
      >
        <LevelIcon className="size-4" />
      </span>
      <span className="flex-1">
        <b className="block text-[15px] leading-[1.6] font-medium text-paper">{label}</b>
        <small className="mt-[3px] block max-w-[60ch] text-[13.5px] leading-[1.5] text-text-faint">
          {hint}
        </small>
      </span>
      <RadioGroupItem
        id={`permission-${id}`}
        value={id}
        className="mt-2 size-[18px] border-[1.5px] border-text-faint bg-transparent shadow-none data-[state=checked]:border-[5px] data-[state=checked]:border-paper dark:bg-transparent [&_svg]:hidden"
      />
    </Label>
  )
}
