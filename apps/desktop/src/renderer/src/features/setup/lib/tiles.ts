import type { AgentId, ToolStatus } from '@shared/models'
import claude from '@renderer/assets/tiles/claude-code-tile.svg?url'
import chatgpt from '@renderer/assets/tiles/chatgpt-tile.svg?url'
import gemini from '@renderer/assets/tiles/gemini-tile.svg?url'
import deepseek from '@renderer/assets/tiles/deepseek-tile.svg?url'
import git from '@renderer/assets/tiles/git.svg?url'
import node from '@renderer/assets/tiles/nodejs.svg?url'

/** Each AI helper's square brand tile (32px in Setup). */
export const AGENT_TILE: Record<AgentId, string> = {
  claude,
  codex: chatgpt,
  antigravity: gemini,
  deepseek
}

/** Each build tool's logo, shown inside a small tile. */
export const TOOL_LOGO: Record<ToolStatus['id'], string> = { git, node }
