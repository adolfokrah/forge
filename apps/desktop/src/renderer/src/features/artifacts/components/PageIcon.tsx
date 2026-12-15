import { Contrast, FileText, LayoutGrid } from 'lucide-react'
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
  if (page?.id === 'site-style') return <Contrast className={cls} strokeWidth={1.6} />
  if (page?.id === 'components') return <LayoutGrid className={cls} strokeWidth={1.6} />
  if (page?.icon) return <Icon name={asIcon(page.icon)} className={cls} size={14} />
  return <FileText className={cls} strokeWidth={1.6} />
}
