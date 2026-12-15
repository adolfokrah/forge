import { Play } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { useMediaPlayer } from '../hooks/useMediaPlayer'
import { clockTime } from '../lib/media-player'

/**
 * A video in a reply (.gm-vid): its first frame dimmed, a round play button and its
 * length. Once played it shows whole, with the native controls.
 */
export function MediaVideo({
  src,
  onError
}: {
  src: string
  onError: () => void
}): React.JSX.Element {
  const { ref, events, started, current, duration, toggle } = useMediaPlayer<HTMLVideoElement>()
  return (
    <span className="relative block overflow-hidden rounded-[12px] border border-line bg-ink">
      <video
        ref={ref}
        src={src}
        preload="metadata"
        controls={started}
        onError={onError}
        {...events}
        className={cn(
          'block w-full',
          started ? 'max-h-[320px] object-contain' : 'h-[140px] object-cover brightness-[.8]'
        )}
      />
      {!started && (
        <>
          <Button
            size="icon"
            aria-label="Play"
            onClick={toggle}
            className="absolute top-[42%] left-1/2 size-[46px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          >
            <Play className="ml-[2px] size-[18px] fill-current" />
          </Button>
          <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-[10px] bg-linear-to-b from-transparent to-ink px-[10px] py-[8px] font-mono text-[12px] text-paper">
            <span>{clockTime(current)}</span>
            <span className="h-[3px] flex-1 rounded-[2px] bg-paper/25" />
            <span>{clockTime(duration)}</span>
          </span>
        </>
      )}
    </span>
  )
}
