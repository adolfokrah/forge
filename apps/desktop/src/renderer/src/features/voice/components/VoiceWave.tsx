import { cn } from '@renderer/lib/cn'
import { useVoiceLevels } from '../hooks/useVoiceLevels'

/** Bars that rise and fall with the voice, newest on the right. Still when muted or reduced motion. */
export function VoiceWave({
  level,
  className
}: {
  level: (() => number) | null
  className?: string
}): React.JSX.Element {
  const levels = useVoiceLevels(level)
  return (
    <div aria-hidden className={cn('flex h-5 shrink-0 items-center gap-[2px]', className)}>
      {levels.map((l, i) => (
        <span
          key={i}
          className="w-[2px] rounded-full bg-paper transition-[height] duration-75 ease-out motion-reduce:transition-none"
          style={{
            height: `${Math.max(2, Math.round(l * 20))}px`,
            opacity: 0.35 + 0.65 * (i / levels.length)
          }}
        />
      ))}
    </div>
  )
}
