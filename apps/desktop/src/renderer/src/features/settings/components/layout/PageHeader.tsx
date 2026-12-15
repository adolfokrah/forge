import { sectionByTitle } from '../../lib/settings-sections'
import { IconTile } from './IconTile'

/** A Settings page's title with its section's icon in a tile, and the line under it (`.sh`). */
export function PageHeader({
  title,
  children
}: {
  title: string
  children?: React.ReactNode
}): React.JSX.Element {
  const section = sectionByTitle(title)
  return (
    <header className="mb-[22px] flex items-start gap-4">
      {section && <IconTile icon={section.icon} size="lg" />}
      <div className="min-w-0">
        <h1 className="text-[26px] leading-[1.35] font-normal tracking-[-0.03em] text-paper">
          {title}
        </h1>
        {children && (
          <p className="mt-[6px] max-w-[62ch] text-[14.5px] leading-[1.6] text-text-muted">
            {children}
          </p>
        )}
      </div>
    </header>
  )
}
