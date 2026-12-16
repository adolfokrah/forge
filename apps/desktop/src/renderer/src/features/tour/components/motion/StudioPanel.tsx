import type { Icon as PhosphorIcon } from '@phosphor-icons/react'
import { cn } from '@renderer/lib/cn'
import { STUDIO_PANEL, STUDIO_TAB_ON, STUDIO_TABS } from '../../lib/studio-classes'

/** One of the Motion editor's panels: its tab strip (the open tab first, then the others), then its body. */
export function StudioPanel({
  Glyph,
  title,
  others = [],
  className,
  children
}: {
  Glyph: PhosphorIcon
  title: string
  /** The panel's other tabs. */
  others?: string[]
  className?: string
  children: React.ReactNode
}): React.JSX.Element {
  return (
    <section className={cn(STUDIO_PANEL, className)}>
      <div className={STUDIO_TABS}>
        <span className={STUDIO_TAB_ON}>
          <Glyph className="size-3.5" /> {title}
        </span>
        {others.map((o) => (
          <span key={o} className="flex h-7 items-center">
            {o}
          </span>
        ))}
      </div>
      {children}
    </section>
  )
}
