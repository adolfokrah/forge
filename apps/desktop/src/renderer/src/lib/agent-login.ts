import type { AgentId, SetupProgress } from '@shared/models'

/** Where an AI's sign-in progress arrives from the main process: `<id>-login`. */
export const loginTarget = (id: AgentId): SetupProgress['target'] => `${id}-login`

/** True when a progress update is about an AI sign-in rather than an install. */
export const isLoginTarget = (target: SetupProgress['target']): boolean => target.endsWith('-login')
