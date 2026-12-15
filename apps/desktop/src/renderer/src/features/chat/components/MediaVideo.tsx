import { Play } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { cn } from '@renderer/lib/cn'
import { useVideoPlayer } from '../hooks/useVideoPlayer'
import { clockTime } from '../lib/media-player'
import { VideoControls } from './video/VideoControls'

/**
 * A video in a reply, in Forge's own player: its real shape, a round play button until it
 * starts, then controls that show on hover or pause. Click plays or pauses, double-click
 * is full screen; space/K, ←/→, M and F work while it's focused.
 */
export function MediaVideo({
  src,
  onError
}: {
  src: string
  onError: () => void
}): React.JSX.Element {
  const { setBox, setVideo, ...p } = useVideoPlayer()
  return (
    <div
      ref={setBox}
      tabIndex={0}
      role="group"
      aria-label="Video"
      onKeyDown={p.onKeyDown}
      onPointerMove={p.onPointerMove}
      onClick={p.toggle}
      onDoubleClick={p.toggleFullscreen}
      style={p.fullscreen ? undefined : { aspectRatio: p.aspect }}
      className={cn(
        'group/video relative block w-full cursor-pointer overflow-hidden rounded-[12px] border border-line bg-black outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
        !p.fullscreen && 'max-h-[420px]',
        p.fullscreen && 'rounded-none border-0',
        p.playing && !p.controlsShown && 'cursor-none'
      )}
    >
      <video
        ref={setVideo}
        src={src}
        preload="metadata"
        playsInline
        onError={onError}
        {...p.events}
        className={cn('block size-full object-contain', !p.started && 'brightness-[.8]')}
      />
      {!p.playing && (
        <Button
          size="icon"
          aria-label="Play"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation()
            p.toggle()
          }}
          className="absolute top-1/2 left-1/2 size-[52px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_8px_24px_-8px_#000]"
        >
          <Play className="ml-[2px] size-[20px] fill-current" />
        </Button>
      )}
      {!p.started && Number.isFinite(p.duration) && (
        <span className="pointer-events-none absolute right-2 bottom-2 rounded-[6px] bg-black/70 px-[6px] py-[2px] font-mono text-[12px] text-white">
          {clockTime(p.duration)}
        </span>
      )}
      {p.started && <VideoControls p={p} />}
    </div>
  )
}
