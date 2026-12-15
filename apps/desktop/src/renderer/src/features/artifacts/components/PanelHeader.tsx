import { Button } from '@renderer/components/ui/button'

/** A side panel's title with its × (frames: .vsh). */
export function PanelHeader({
  icon,
  title,
  closeTitle = 'Close',
  onClose
}: {
  icon?: React.ReactNode
  title: React.ReactNode
  closeTitle?: string
  onClose: () => void
}): React.JSX.Element {
  return (
    <div className="flex min-w-0 items-center gap-2 text-[13px] [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-text-faint">
      {icon}
      <b className="min-w-0 flex-1 truncate font-medium">{title}</b>
      <Button
        variant="ghost"
        size="icon-xs"
        className="-my-1 size-5 text-[13px] font-normal text-text-faint"
        title={closeTitle}
        onClick={onClose}
      >
        ×
      </Button>
    </div>
  )
}
