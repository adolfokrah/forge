import { ItemGroup } from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import { ROWS } from '../../lib/classes'

/** A bordered box of setting rows. */
export function SettingsRows({
  className,
  children
}: {
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return <ItemGroup className={cn(ROWS, className)}>{children}</ItemGroup>
}
