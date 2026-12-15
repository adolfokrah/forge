import { Icon } from '@renderer/components/ui/Icon'
import { Badge } from '@renderer/components/ui/badge'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import type { IconName } from '@renderer/lib/icons'

/**
 * Save or Publish in the pane's tab row (frames: .pbtn): 28px, an icon, the word, an
 * optional count, a chevron. Save is outlined; Publish is solid paper.
 */
export function PaneMenuTrigger({
  icon,
  label,
  count,
  solid = false,
  chevron = true,
  busy = false,
  className,
  ...props
}: React.ComponentProps<'button'> & {
  icon: IconName
  label: string
  count?: number
  solid?: boolean
  chevron?: boolean
  busy?: boolean
}): React.JSX.Element {
  return (
    <Button
      variant={solid ? 'default' : 'outline'}
      className={cn(
        'h-7 gap-[6px] rounded-[8px] px-[10px] text-[13.5px] whitespace-nowrap has-[>svg]:px-[10px] [&_svg:not([class*=size-])]:size-[14px]',
        solid
          ? 'font-medium data-[state=open]:shadow-[0_0_0_3px_color-mix(in_srgb,var(--paper)_20%,transparent)]'
          : 'font-normal data-[state=open]:bg-ink-3',
        className
      )}
      {...props}
    >
      <Icon name={busy ? 'loading' : icon} spin={busy} />
      {label}
      {!!count && <Badge className="h-4 min-w-4 px-1 py-0 font-semibold">{count}</Badge>}
      {chevron && (
        <Icon
          name="chevron-down"
          className={cn('size-[10px]', solid ? 'text-ink' : 'text-text-faint')}
        />
      )}
    </Button>
  )
}
