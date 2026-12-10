import type { AgentId } from '@shared/models'
import { mergePath } from './shell-env'

// The environment Claude Code and Codex start with: the person's own, minus what
// would make them behave as if run from somewhere else.

/** Set when Forge itself runs inside a Claude Code session (e.g. while developing it). */
const CLAUDE_SESSION = [
  'CLAUDECODE',
  'CLAUDE_CODE_ENTRYPOINT',
  'CLAUDE_CODE_SSE_PORT',
  'CLAUDE_CODE_SESSION_ID',
  'CLAUDE_AGENT_SDK_VERSION'
]

/**
 * Keys that would quietly switch Codex off the person's ChatGPT plan. Codex keeps
 * its own sign-in (ChatGPT or an API key given to `codex login`), so nothing is lost.
 */
const CODEX_KEYS = ['OPENAI_API_KEY', 'CODEX_API_KEY', 'CODEX_ACCESS_TOKEN']

export function agentEnv(
  agent: AgentId,
  env: NodeJS.ProcessEnv,
  opts: { pathDir?: string } = {}
): NodeJS.ProcessEnv {
  const out = { ...env }
  for (const k of CLAUDE_SESSION) delete out[k]
  if (agent === 'codex') for (const k of CODEX_KEYS) delete out[k]
  // ANTHROPIC_API_KEY stays: someone who set it chose to pay per use (see billingSource).
  if (opts.pathDir) out.PATH = mergePath(opts.pathDir, out.PATH)
  return out
}

/** Whether Claude Code will bill the person's Claude plan or an API key / cloud provider. */
export function billingSource(env: NodeJS.ProcessEnv): 'plan' | 'api-key' | 'cloud' {
  if (env.CLAUDE_CODE_USE_BEDROCK || env.CLAUDE_CODE_USE_VERTEX || env.CLAUDE_CODE_USE_FOUNDRY)
    return 'cloud'
  if (env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN) return 'api-key'
  return 'plan'
}
