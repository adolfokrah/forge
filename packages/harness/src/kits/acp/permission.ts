// An ACP permission request, answered the way the person's permission level says:
// skip and auto allow, ask shows a card in chat. The answer is one of the options the
// agent offered (allow once, always allow, reject).

import type { PermissionLevel } from '../../contract/events'
import type { AskUser } from '../../contract/turn'
import type { AcpPermissionRequest } from './client'
import { mcpToolLabel, type AcpServerNames } from './updates'

/** The option id to answer with, or null to cancel the tool. `name` titles a card with no title. */
export async function answerPermission(
  request: AcpPermissionRequest,
  permissions: PermissionLevel,
  ask: AskUser,
  name: string,
  /** The MCP servers the session has, so their tools are named in plain words. */
  servers: AcpServerNames = []
): Promise<string | null> {
  const allowOnce = request.options.find((o) => o.kind === 'allow_once')?.optionId
  const allowAlways = request.options.find((o) => o.kind === 'allow_always')?.optionId
  const deny =
    request.options.find((o) => o.kind === 'reject_once')?.optionId ??
    request.options.find((o) => o.kind === 'reject_always')?.optionId
  const allow = allowOnce ?? allowAlways
  if (!allow) return null
  if (permissions === 'skip') return allowAlways ?? allow
  if (permissions === 'auto') return allow
  const title = request.toolCall.title
  const mcp = title ? mcpToolLabel(title, servers) : null
  const answer = await ask({
    kind: 'permission',
    title: mcp ?? title ?? `Let ${name} do this?`,
    // "other" says nothing to a person.
    detail: mcp || request.toolCall.kind === 'other' ? null : (request.toolCall.kind ?? null)
  }).answer
  const decision = answer?.kind === 'permission' ? answer.decision : 'deny'
  if (decision === 'always') return allowAlways ?? allow
  if (decision === 'allow') return allow
  return deny ?? null
}
