import { Slider } from '@renderer/components/ui/slider'

/** The video's seek bar: played in white, loaded ahead in grey, drag or click to jump. */
export function VideoSeek({
  current,
  duration,
  buffered,
  onSeek
}: {
  current: number
  duration: number
  buffered: number
  onSeek: (seconds: number) => void
}): React.JSX.Element {
  const length = Number.isFinite(duration) && duration > 0 ? duration : 1
  return (
    <div className="relative flex h-4 flex-1 items-center">
      <span aria-hidden className="absolute inset-x-0 h-[3px] rounded-full bg-white/20" />
      <span
        aria-hidden
        className="absolute left-0 h-[3px] rounded-full bg-white/35"
        style={{ width: `${buffered * 100}%` }}
      />
      <Slider
        aria-label="Seek"
        min={0}
        max={length}
        step={0.05}
        value={[Math.min(current, length)]}
        onValueChange={([v]) => onSeek(v)}
        className="relative *:data-[slot=slider-track]:h-[3px] *:data-[slot=slider-track]:bg-transparent [&_[data-slot=slider-range]]:bg-white [&_[data-slot=slider-thumb]]:size-3 [&_[data-slot=slider-thumb]]:border-0 [&_[data-slot=slider-thumb]]:bg-white [&_[data-slot=slider-thumb]]:opacity-0 hover:[&_[data-slot=slider-thumb]]:opacity-100"
      />
    </div>
  )
}
