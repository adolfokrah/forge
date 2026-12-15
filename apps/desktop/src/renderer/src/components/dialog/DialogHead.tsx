import type { ReactNode } from 'react'
import { X as XIcon } from '@phosphor-icons/react'
import {
  DialogClose,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from '@renderer/components/ui/dialog'
import { SUBTITLE, TITLE } from '@renderer/lib/dialog-classes'
import { cn } from '@renderer/lib/cn'

/** A dialog's header from the design: the title, a line under it, and a faint × on the right. */
export function DialogHead({
  title,
  subtitle,
  icon,
  closeDisabled
}: {
  title: ReactNode
  subtitle?: ReactNode
  /** A small tile before the title (Add MCP server). */
  icon?: ReactNode
  closeDisabled?: boolean
}): React.JSX.Element {
  return (
    <div className="flex gap-3">
      <DialogHeader className="flex-1 gap-0 text-left sm:text-left">
        <DialogTitle className={cn(TITLE, !!icon && 'flex items-center gap-2.5')}>
          {icon}
          {title}
        </DialogTitle>
        {subtitle && <DialogDescription className={SUBTITLE}>{subtitle}</DialogDescription>}
      </DialogHeader>
      <DialogClose
        disabled={closeDisabled}
        aria-label="Close"
        className="h-fit rounded-[4px] p-0.5 text-text-faint outline-none hover:text-paper focus-visible:ring-2 focus-visible:ring-brand disabled:opacity-50"
      >
        <XIcon className="size-3.5" />
      </DialogClose>
    </div>
  )
}
