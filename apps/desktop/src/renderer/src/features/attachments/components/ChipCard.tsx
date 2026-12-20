import { X } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import type { IconName } from '@renderer/lib/icons'

/**
 * The chip's look (.chip4, frame split-attach-ready), shared by the drafts above the text box
 * and the attachments of a sent message: a picture or icon, a name, what it is, and remove.
 */
export function ChipCard({
  label,
  meta,
  title,
  preview,
  icon,
  badge = false,
  onRemove,
  testId
}: {
  label: string
  meta: string
  title?: string
  /** A picture to show instead of the icon. */
  preview?: string | null
  icon: IconName
  /** A Figma badge over the picture. */
  badge?: boolean
  onRemove?: () => void
  testId?: string
}): React.JSX.Element {
  return (
    <span
      data-testid={testId}
      title={title ?? label}
      className="relative flex max-w-[176px] min-w-0 items-center gap-[7px] rounded-[8px] border border-line bg-ink-2 py-[3px] pr-[8px] pl-[3px] text-[13px]"
    >
      {preview ? (
        <img src={preview} alt="" className="size-[26px] flex-none rounded-[5px] object-cover" />
      ) : (
        <span className="grid size-[26px] flex-none place-items-center rounded-[5px] bg-ink-3 text-text-muted">
          <Icon name={icon} className="size-[14px]" />
        </span>
      )}
      {preview && badge && (
        <span className="absolute top-[19px] left-[19px] grid size-[13px] place-items-center rounded-[4px] bg-paper text-ink">
          <Icon name="symbol-color" className="size-[8px]" />
        </span>
      )}
      <span className="min-w-0">
        <b className="block max-w-[110px] truncate text-[12.5px] font-medium text-paper">{label}</b>
        <small className="block max-w-[110px] truncate text-[11.5px] text-text-faint">{meta}</small>
      </span>
      {onRemove && (
        <Button
          variant="ghost"
          size="icon-xs"
          title="Remove"
          className="ml-[4px] size-4 flex-none text-text-faint hover:text-paper"
          onClick={onRemove}
        >
          <X className="size-3" />
        </Button>
      )}
    </span>
  )
}
