import { CircleHalf as Contrast, FileText, GridFour as LayoutGrid } from '@phosphor-icons/react'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import type { PageItem } from '../types'
import { asIcon } from '@renderer/lib/icons'

/** A page's icon: Site style's half circle, Components' grid, or the one the person chose. */
export function PageIcon({
  page,
  className
}: {
  page: PageItem | undefined
  className?: string
}): React.JSX.Element {
  const cls = cn('size-3.5 shrink-0', className)
  if (page?.id === 'site-style') return <Contrast className={cls} />
  if (page?.id === 'components') return <LayoutGrid className={cls} />
  if (page?.icon) return <Icon name={asIcon(page.icon)} className={cls} size={14} />
  return <FileText className={cls} />
}
