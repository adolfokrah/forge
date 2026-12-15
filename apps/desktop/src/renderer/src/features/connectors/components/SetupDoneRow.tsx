import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { INLINE_LINK } from '../lib/classes'

/** A finished setup step: a tick, what is connected or saved, and one action (Disconnect, Replace). */
export function SetupDoneRow({
  action,
  actionTitle,
  onAction,
  children
}: {
  action: string
  actionTitle?: string
  onAction?: () => void
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <div className="flex items-center gap-2 border-b border-line py-[9px] text-[12.5px] text-paper">
      <Icon name="pass-filled" className="size-[14px] flex-none text-brand" />
      <span className="min-w-0 flex-1">{children}</span>
      <Button variant="link" title={actionTitle} className={INLINE_LINK} onClick={onAction}>
        {action}
      </Button>
    </div>
  )
}
