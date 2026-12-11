import { cn } from '@renderer/lib/cn'
import { useClipState } from '../hooks/useClipState'
import type { SceneScript } from '../lib/timeline'

/** The clip's chapters: the one playing is lit; clicking one jumps there. */
export function TourChapters({
  script,
  t,
  onSeek
}: {
  script: SceneScript
  t: number
  onSeek: (at: number) => void
}): React.JSX.Element {
  const { chapter } = useClipState(script, t)
  return (
    <ol className="tour-chapters">
      {script.chapters.map((c, i) => (
        <li key={c.label}>
          <button
            type="button"
            className={cn(i === chapter && 'on', i < chapter && 'past')}
            onClick={() => onSeek(c.at)}
          >
            <span className="tour-chapter-n">{i + 1}</span>
            <span className="tour-chapter-label">{c.label}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}
