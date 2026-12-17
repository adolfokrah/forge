// Antigravity CLI over ACP (`agy acp`), on the harness standard's ACP client.
// Only Antigravity's own shapes live here: its session options, and the session
// `_meta` that appends Forge's instructions to its system prompt.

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
  type?: string
  currentValue: string
  options: AcpConfigChoice[]
}

export interface AcpModelInfo {
  modelId: string
  name: string
}

export interface AcpModeInfo {
  id: string
  name: string
  description?: string
}

export interface AcpSession {
  sessionId: string
  configOptions?: AcpConfigOption[]
  models?: { availableModels: AcpModelInfo[]; currentModelId: string }
  modes?: { currentModeId: string; availableModes: AcpModeInfo[] }
}

export interface AcpAuthMethod {
  id: string
  name: string
  description?: string
}

export interface AcpInitializeResult {
  protocolVersion: number
  agentInfo: { name: string; version: string }
  agentCapabilities?: Record<string, unknown>
  authMethods?: AcpAuthMethod[]
}

/** Antigravity adds Forge's instructions to its system prompt through the session's `_meta`. */
export const ANTIGRAVITY: AcpAgentInfo = {
  name: 'Antigravity',
  instructionsMeta: (instructions) => ({ antigravity: { systemPrompt: { append: instructions } } })
}

export type {
  AcpHandlers,
  AcpPermissionAnswer,
  AcpPermissionRequest,
  AcpUpdate
} from '@forge/harness/kits/acp'

/** One live Antigravity ACP process. */
export class AntigravityAcp extends AcpClient<AcpSession, AcpInitializeResult> {
  /** Starts the agent. `command`, `args` and `env` are the caller's (see managed.ts). */
  static start(
    command: string,
    args: readonly string[],
    env: NodeJS.ProcessEnv,
    handlers: AcpHandlers = {}
  ): AntigravityAcp {
    return new AntigravityAcp(spawn(command, args, { env, stdio: 'pipe' }), handlers, ANTIGRAVITY)
  }

  /** Picks a model, thinking level or mode advertised by `session/new`. */
  override async setConfigOption(
    sessionId: string,
    configId: string,
    value: string
  ): Promise<AcpConfigOption[] | undefined> {
    return (await super.setConfigOption(sessionId, configId, value)) as
      AcpConfigOption[] | undefined
  }
}
