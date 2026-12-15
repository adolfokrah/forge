import { Pause, Play } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { useMediaPlayer } from '../hooks/useMediaPlayer'
import { useWaveform } from '../hooks/useWaveform'
import { clockTime, progressOf } from '../lib/media-player'

/** A sound in a reply (.gm-aud): play, its name and time, and its real waveform, filling as it plays. */
export function MediaAudio({
  src,
  name,
  onError
}: {
  src: string
  name: string
  onError: () => void
}): React.JSX.Element {
  const wave = useWaveform(src)
  const { ref, events, playing, current, duration, toggle, seekAt } =
    useMediaPlayer<HTMLAudioElement>(wave.duration)
  const done = progressOf(current, duration)
  const bars = wave.bars
  return (
    <span
      title={name}
      className="flex items-center gap-[10px] rounded-[12px] border border-line bg-ink-2 px-[12px] py-[10px]"
    >
      <audio
        ref={ref}
        src={src}
        preload="metadata"
        onError={onError}
        {...events}
        className="hidden"
      />
      <Button
        size="icon"
        aria-label={playing ? 'Pause' : 'Play'}
        onClick={toggle}
        className="size-8 flex-none rounded-full"
      >
        {playing ? (
          <Pause className="size-[13px] fill-current" />
        ) : (
          <Play className="ml-[2px] size-[13px] fill-current" />
        )}
      </Button>
      <span className="max-w-[45%] min-w-0 text-[13px] leading-[1.6] text-paper">
        <span className="block truncate">{name}</span>
        <small className="block font-mono text-[11.5px] text-text-faint">
          {clockTime(current)} / {clockTime(duration)}
        </small>
      </span>
      <Button
        variant="ghost"
        aria-label="Play from here"
        onClick={seekAt}
        className="h-[28px] min-w-0 flex-1 gap-[2px] rounded-none p-0 hover:bg-transparent"
      >
        {bars.map((h, i) => (
          <i
            key={i}
            style={{ height: `${h}%` }}
            className={cn(
              'flex-1 rounded-[2px] transition-colors duration-150',
              (i + 0.5) / bars.length <= done ? 'bg-paper' : 'bg-text-faint'
            )}
          />
        ))}
      </Button>
    </span>
  )
}
