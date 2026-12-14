import type { AgentId, SetupProgress } from '@shared/models'

/** The setup-progress target each AI reports its sign-in under. */
const LOGIN_TARGETS: Record<AgentId, SetupProgress['target']> = {
  claude: 'claude-login',
  codex: 'codex-login',
  deepseek: 'deepseek-login',
  antigravity: 'antigravity-login'
}

const LOGIN_TARGET_SET = new Set<SetupProgress['target']>(Object.values(LOGIN_TARGETS))

/** Where an AI's sign-in progress arrives from the main process. */
export const loginTarget = (id: AgentId): SetupProgress['target'] => LOGIN_TARGETS[id]

/** True when a progress update is about an AI sign-in rather than an install. */
export const isLoginTarget = (target: SetupProgress['target']): boolean =>
  LOGIN_TARGET_SET.has(target)
