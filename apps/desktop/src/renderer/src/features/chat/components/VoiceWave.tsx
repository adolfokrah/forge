import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { liveHeight } from '../lib/media-player'

/**
 * A sound's waveform like a voice note: thin rounded bars on a centre line, the played
 * part coloured, and the bars at the play position moving with the music.
 */
export function VoiceWave({
  bars,
  progress,
  playing,
  level,
  onSeek
}: {
  bars: number[]
  /** 0–1. */
  progress: number
  playing: boolean
  /** How loud it is right now, 0–1. */
  level: number
  onSeek: (e: React.MouseEvent<HTMLElement>) => void
}): React.JSX.Element {
  const playBar = progress * bars.length
  return (
    <Button
      variant="ghost"
      aria-label="Play from here"
      onClick={onSeek}
      className="relative h-[30px] min-w-0 flex-1 justify-between gap-[2px] rounded-none p-0 hover:bg-transparent"
    >
      {bars.map((h, i) => (
        <i
          key={i}
          style={{ height: `${playing ? liveHeight(h, i, playBar, level) : h}%` }}
          className={cn(
            'w-[2.5px] min-w-[2px] shrink rounded-full transition-[height,background-color] duration-100 ease-out',
            (i + 0.5) / bars.length <= progress ? 'bg-paper' : 'bg-text-dim'
          )}
        />
      ))}
    </Button>
  )
}
