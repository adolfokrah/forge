import type { ToolStatus } from '@shared/models'
import git from '@renderer/assets/tiles/git.svg?url'
import node from '@renderer/assets/tiles/nodejs.svg?url'

/** Each build tool's logo, shown inside a small tile. */
export const TOOL_LOGO: Record<ToolStatus['id'], string> = { git, node }
