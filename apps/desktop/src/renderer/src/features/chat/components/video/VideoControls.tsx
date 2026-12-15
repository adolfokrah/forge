import {
  CornersOut as Maximize,
  Pause,
  PictureInPicture as PictureInPicture2,
  Play,
  SpeakerLow as Volume1,
  SpeakerHigh as Volume2,
  SpeakerX as VolumeX
} from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { Slider } from '@renderer/components/ui/slider'
import { cn } from '@renderer/lib/cn'
import type { VideoPlayer } from '../../hooks/useVideoPlayer'
import { SPEEDS, clockTime, speedLabel } from '../../lib/media-player'
import { VideoSeek } from './VideoSeek'

const ICON_BUTTON =
  'size-8 rounded-[8px] text-white/85 hover:bg-white/15 hover:text-white [&_svg]:size-[16px]'

/** The bar over the video's bottom: play, time and seek, sound, speed, picture in picture, open large. */
export function VideoControls({ p }: { p: Omit<VideoPlayer, 'setVideo'> }): React.JSX.Element {
  const VolumeIcon = p.muted || p.volume === 0 ? VolumeX : p.volume < 0.5 ? Volume1 : Volume2
  return (
    <div
      className={cn(
        'absolute inset-x-0 bottom-0 flex flex-col gap-1 bg-black/65 px-3 pt-2 pb-2 text-white transition-opacity duration-200',
        p.controlsShown ? 'opacity-100' : 'pointer-events-none opacity-0'
      )}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
    >
      <VideoSeek current={p.current} duration={p.duration} buffered={p.buffered} onSeek={p.seek} />
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label={p.playing ? 'Pause' : 'Play'}
          className={ICON_BUTTON}
          onClick={p.toggle}
        >
          {p.playing ? <Pause className="fill-current" /> : <Play className="fill-current" />}
        </Button>
        <div className="group/vol flex items-center">
          <Button
            variant="ghost"
            size="icon"
            aria-label={p.muted ? 'Unmute' : 'Mute'}
            className={ICON_BUTTON}
            onClick={p.toggleMute}
          >
            <VolumeIcon />
          </Button>
          <Slider
            aria-label="Volume"
            min={0}
            max={1}
            step={0.05}
            value={[p.muted ? 0 : p.volume]}
            onValueChange={([v]) => p.setVolume(v)}
            className="w-0 overflow-hidden opacity-0 transition-all duration-200 group-hover/vol:mr-2 group-hover/vol:w-20 group-hover/vol:opacity-100 *:data-[slot=slider-track]:h-[3px] *:data-[slot=slider-track]:bg-white/25 [&_[data-slot=slider-range]]:bg-white [&_[data-slot=slider-thumb]]:size-3 [&_[data-slot=slider-thumb]]:border-0 [&_[data-slot=slider-thumb]]:bg-white"
          />
        </div>
        <span className="font-mono text-[12px] text-white/85 tabular-nums">
          {clockTime(p.current)} / {clockTime(p.duration)}
        </span>
        <span className="flex-1" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              aria-label="Speed"
              className="h-8 rounded-[8px] px-2 font-mono text-[12px] text-white/85 hover:bg-white/15 hover:text-white"
            >
              {speedLabel(p.rate)}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="end" className="min-w-24">
            <DropdownMenuRadioGroup
              value={String(p.rate)}
              onValueChange={(v) => p.setRate(Number(v))}
            >
              {SPEEDS.map((s) => (
                <DropdownMenuRadioItem key={s} value={String(s)}>
                  {speedLabel(s)}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {p.canPip && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Picture in picture"
            className={ICON_BUTTON}
            onClick={p.togglePip}
          >
            <PictureInPicture2 />
          </Button>
        )}
        {p.canExpand && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open large"
            title="Open large (F)"
            className={ICON_BUTTON}
            onClick={p.expand}
          >
            <Maximize />
          </Button>
        )}
      </div>
    </div>
  )
}
