import { cn } from '@renderer/lib/cn'
import { projectTile, type TileTone } from '../lib/project-tile'

const TONE: Record<TileTone, string> = {
  paper: 'bg-paper text-ink',
  brand: 'bg-brand text-on-brand',
  muted: 'bg-text-muted text-ink',
  ink: 'border border-line bg-ink-3 text-paper'
}

/** A project's letter tile in the sidebar, coloured the same each time. */
export function ProjectTile({
  id,
  name,
  className
}: {
  id: string
  name: string
  /** Home's recent list draws it larger. */
  className?: string
}): React.JSX.Element {
  const { letter, tone } = projectTile(id, name)
  return (
    <i
      aria-hidden
      className={cn(
        'grid size-[18px] shrink-0 place-items-center rounded-[5px] text-[10px] font-semibold not-italic',
        TONE[tone],
        className
      )}
    >
      {letter}
    </i>
  )
}
