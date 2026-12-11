import { CLIP_SECONDS } from '../lib/stage'
import { chapterAt, isClicking, loopOpacity, type SceneScript } from '../lib/timeline'

/** What a clip shows at `t`: the fade, whether it's clicking, and the chapter playing. */
export function useClipState(
  script: SceneScript,
  t: number
): { opacity: number; clicking: boolean; chapter: number } {
  return {
    opacity: loopOpacity(t, CLIP_SECONDS),
    clicking: isClicking(script.clicks, t),
    chapter: chapterAt(script.chapters, t)
  }
}
