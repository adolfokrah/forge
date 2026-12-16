import { cn } from '@renderer/lib/cn'
import { VIDEO_SCENES, videoSceneAt } from '../../lib/motion-scene'
import { LoafArt } from '../site/LoafArt'

/**
 * One frame of the demo launch video, `v` seconds in, drawn `width` pixels wide (16:9): the
 * loaf, and the scene's title sliding in. `picked` rings the title (pointed at in the player).
 */
export function MotionFrame({
  v,
  width,
  gold = false,
  picked = false
}: {
  v: number
  width: number
  gold?: boolean
  picked?: boolean
}): React.JSX.Element {
  const { index, progress } = videoSceneAt(v)
  const scene = VIDEO_SCENES[index]
  const enter = Math.min(1, progress * 4)
  return (
    <div
      className="relative overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#3a2416,#120b07_70%)] text-[#f6eadb]"
      style={{ width, height: (width * 9) / 16, fontSize: width / 24 }}
    >
      <div
        className="absolute right-[6%] bottom-[8%] w-[38%]"
        style={{ transform: `scale(${0.9 + progress * 0.15}) rotate(${(progress - 0.5) * 6}deg)` }}
      >
        <LoafArt />
      </div>
      <div
        className="absolute top-[28%] left-[7%] max-w-[55%]"
        style={{ opacity: enter, transform: `translateY(${(1 - enter) * 0.8}em)` }}
      >
        <b
          className={cn(
            'block text-[1.6em] leading-[1.1] font-semibold tracking-[-0.02em]',
            gold && 'text-[#e8b64c]',
            picked && 'outline-2 outline-offset-4 outline-paper'
          )}
          data-tour="motion-title"
        >
          {scene.title}
        </b>
        <span className="mt-[0.5em] block text-[0.7em] opacity-70">{scene.sub}</span>
      </div>
    </div>
  )
}
