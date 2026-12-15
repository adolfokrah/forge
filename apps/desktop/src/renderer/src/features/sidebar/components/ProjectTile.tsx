import { Folder } from 'lucide-react'
import { cn } from '@renderer/lib/cn'
import { useProjectIcon } from '../hooks/useProjectIcon'

/** A project's icon in the sidebar and Settings: its site's favicon, or a folder. */
export function ProjectTile({
  id,
  className
}: {
  id: string
  className?: string
}): React.JSX.Element {
  const { favicon } = useProjectIcon(id)
  return favicon ? (
    <img
      src={favicon}
      alt=""
      aria-hidden
      className={cn('size-4 shrink-0 rounded-[3px] object-contain', className)}
    />
  ) : (
    <Folder
      aria-hidden
      strokeWidth={1.6}
      className={cn('size-4 shrink-0 text-text-faint', className)}
    />
  )
}
