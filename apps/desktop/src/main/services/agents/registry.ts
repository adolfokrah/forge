import type { AgentStatus } from '@shared/models'
import { getUserEnv } from './shell-env'
import { detectClaude } from './claude/detect'
import { detectCodex } from './codex/detect'

export async function detectAgents(): Promise<AgentStatus[]> {
  const env = await getUserEnv()
  return Promise.all([detectClaude(env), detectCodex(env)])
}
