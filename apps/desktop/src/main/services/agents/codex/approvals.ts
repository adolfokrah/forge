import type { PermissionLevel } from '@shared/models'
import type { AskUser } from '../ask-user'
import { SERVER_NAME as BROWSER_SERVER } from '../../browser/mcp-server'

// Codex asking before a connector's tool runs, and what a connector asks of the person.

/**
 * When Codex asks before using a connector's tool. Forge's own preview tools never ask
 * (local preview only). "Always ask" shows a card for any tool that can change something
 * (tools the service marks read-only run straight away); the other modes don't ask.
 */
export function mcpApproval(server: string, level: PermissionLevel): 'approve' | 'writes' {
  return server === BROWSER_SERVER || level !== 'ask' ? 'approve' : 'writes'
}

type Elicitation = {
  serverName?: unknown
  message?: unknown
  _meta?: Record<string, unknown> | null
}

/**
 * A connector wants something from the person. Codex's own "may this tool run?" question
 * becomes a permission card; anything else a server asks for (forms, links to open) is
 * declined, since Forge has nowhere to show it.
 */
export async function answerElicitation(
  params: Elicitation,
  ask: AskUser
): Promise<{ action: 'accept' | 'decline'; content: null; _meta: Record<string, string> | null }> {
  const meta = params._meta ?? {}
  if (meta['codex_approval_kind'] !== 'mcp_tool_call')
    return { action: 'decline', content: null, _meta: null }
  const server = typeof params.serverName === 'string' ? params.serverName : 'a connector'
  const tool = typeof meta['tool_name'] === 'string' ? meta['tool_name'] : 'a tool'
  const shown = meta['tool_params_display'] ?? meta['tool_params']
  const a = await ask({
    kind: 'permission',
    title: `Use ${tool} (${server})`,
    detail:
      [
        typeof params.message === 'string' ? params.message : null,
        shown ? JSON.stringify(shown) : null
      ]
        .filter(Boolean)
        .join('\n')
        .slice(0, 2000) || null
  }).answer
  const d = a?.kind === 'permission' ? a.decision : 'deny'
  if (d === 'deny') return { action: 'decline', content: null, _meta: null }
  return { action: 'accept', content: null, _meta: d === 'always' ? { persist: 'session' } : null }
}
