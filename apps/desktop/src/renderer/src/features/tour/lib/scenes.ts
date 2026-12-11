// Which script each tour step's clip plays.
import type { TourStepId } from './steps'
import type { SceneScript } from './timeline'
import { CHAT_SCRIPT } from './chat-scene'
import { ART_SCRIPT } from './artifacts-scene'
import { CONN_SCRIPT } from './connectors-scene'

export const SCRIPTS: Record<TourStepId, SceneScript> = {
  chat: CHAT_SCRIPT,
  artifacts: ART_SCRIPT,
  connectors: CONN_SCRIPT
}
