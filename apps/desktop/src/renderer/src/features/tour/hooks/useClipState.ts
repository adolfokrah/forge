import { CLIP_SECONDS } from '../lib/stage'
import { chapterAt, isClicking, loopOpacity, type SceneScript } from '../lib/timeline'

/** What a clip shows at `t`: the fade, whether it's clicking, and the chapter playing. */
export function useClipState(
  script: SceneScript,
  t: number
): { opacity: number; clicking: boolean; chapter: number } {
  return {
    // A recording that ends on its last frame only fades in.
    opacity: script.holdEnd ? Math.min(1, t / 0.5) : loopOpacity(t, script.length ?? CLIP_SECONDS),
    clicking: isClicking(script.clicks, t),
    chapter: chapterAt(script.chapters, t)
  }
}
