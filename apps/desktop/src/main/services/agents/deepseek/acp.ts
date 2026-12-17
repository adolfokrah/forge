// DeepSeek Harness over ACP (`dsh --profile acp`), on the harness standard's ACP
// client. Only DeepSeek's own shapes live here: its grouped model choices.

import { AcpClient, type AcpAgentInfo, type AcpHandlers } from '@forge/harness/kits/acp'
import { spawnTool as spawn } from '../../../lib/spawn'

/** One choice of a session config select (the model, or the reasoning effort). */
export interface AcpConfigChoice {
  value: string
  name: string
  description?: string
}

/** A session config select, as `session/new` reports it. */
export interface AcpConfigOption {
  id: string
  name: string
  category: string
  type: string
  currentValue: string
  options: { group: string; name: string; options: AcpConfigChoice[] }[]
}

export interface AcpSession {
  sessionId: string
  configOptions?: AcpConfigOption[]
}

export interface AcpInitializeResult {
  protocolVersion: number
  agentInfo: { name: string; version: string }
  agentCapabilities?: { promptCapabilities?: { image?: boolean } }
}

export type {
  AcpHandlers,
  AcpPermissionAnswer,
  AcpPermissionRequest,
  AcpUpdate
} from '@forge/harness/kits/acp'

/** DeepSeek has no way to add to its system prompt: instructions go with the first message. */
export const DEEPSEEK: AcpAgentInfo = { name: 'DeepSeek' }

/** One live DeepSeek Harness ACP process. */
export class DeepSeekAcp extends AcpClient<AcpSession, AcpInitializeResult> {
  /** Starts the agent. `command`, `args` and `env` are the caller's (see launch.ts). */
  static start(
    command: string,
    args: readonly string[],
    env: NodeJS.ProcessEnv,
    handlers: AcpHandlers = {}
  ): DeepSeekAcp {
    return new DeepSeekAcp(spawn(command, args, { env, stdio: 'pipe' }), handlers, DEEPSEEK)
  }
}
