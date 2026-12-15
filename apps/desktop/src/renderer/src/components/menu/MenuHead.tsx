import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import type { IconName } from '@renderer/lib/icons'

/**
 * The top of the pane's Save and Publish menus (frames: .ddh): an 18px mark, a name, a
 * line under it, and a link out.
 */
export function MenuHead({
  icon,
  title,
  sub,
  linkTitle,
  onLink
}: {
  icon: IconName
  title: string
  sub: React.ReactNode
  linkTitle?: string
  onLink?: () => void
}): React.JSX.Element {
  return (
    <div className="flex items-center gap-[10px] px-2 pt-2 pb-[10px]">
      <Icon name={icon} className="size-[18px] flex-none text-[18px] text-paper" />
      <span className="min-w-0 flex-1">
        <b className="block truncate text-[14px] font-medium text-paper">{title}</b>
        <small className="block text-[12.5px] leading-[1.45] text-text-faint">{sub}</small>
      </span>
      {onLink && (
        <Button
          variant="ghost"
          size="icon-xs"
          title={linkTitle}
          aria-label={linkTitle}
          className="text-text-faint [&_svg:not([class*=size-])]:size-[14px]"
          onClick={onLink}
        >
          <Icon name="link-external" />
        </Button>
      )}
    </div>
  )
}
