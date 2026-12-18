import tile from '../assets/claude-code-tile.svg?raw'
import { tileUrl } from '@renderer/lib/harness-info'

// The tour's AI is always Claude. Its tile is bundled with the tour (a copy of
// main/services/agents/tiles/claude-code-tile.svg), because a recorded tour runs without
// Forge's main process, where the live tiles come from.

/** Claude's square tile, as an image source, for the tour's model button and sidebar. */
export const DEMO_AGENT_TILE = tileUrl(tile)
