// Which script each tour step's clip plays.
import type { TourStepId } from './steps'
import type { SceneScript } from './timeline'
import { CHAT_SCRIPT } from './chat-scene'
import { ART_SCRIPT } from './artifacts-scene'
import { MOTION_SCRIPT } from './motion-scene'
import { PHONE_SCRIPT } from './phone-scene'
import { HERO_SCRIPT } from './hero-scene'

export const SCRIPTS: Record<TourStepId, SceneScript> = {
  chat: CHAT_SCRIPT,
  artifacts: ART_SCRIPT,
  motion: MOTION_SCRIPT,
  phone: PHONE_SCRIPT
}

/** What a recording can film: a tour step's clip, or the website's hero video. */
export type RecordedClip = TourStepId | 'hero'

/** The script a recording plays. */
export function recordedScript(clip: RecordedClip): SceneScript {
  return clip === 'hero' ? HERO_SCRIPT : SCRIPTS[clip]
}
