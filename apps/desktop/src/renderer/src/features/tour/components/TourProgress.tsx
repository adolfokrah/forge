import { Progress } from '@renderer/components/ui/progress'
import { CLIP_SECONDS } from '../lib/stage'
import { clipTime } from '../lib/steps'

/** How far the clip has played: a thin bar and "0:12 / 0:30". */
export function TourProgress({ t }: { t: number }): React.JSX.Element {
  return (
    <div aria-hidden>
      <Progress
        value={(t / CLIP_SECONDS) * 100}
        className="mt-4 h-[3px] rounded-[2px] bg-ink-3 *:data-[slot=progress-indicator]:rounded-[2px] *:data-[slot=progress-indicator]:transition-none"
      />
      <small className="mt-1.5 block text-[12px] leading-[1.6] text-text-faint">
        {clipTime(t, CLIP_SECONDS)}
      </small>
    </div>
  )
}
