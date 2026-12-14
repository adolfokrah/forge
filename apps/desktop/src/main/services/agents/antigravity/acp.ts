// ACP v1 over stdio, the way Antigravity CLI serves an editor (`agy acp`).
// Newline-delimited JSON-RPC: the client asks, the agent streams `session/update`
// notifications and asks for permission before tools.

import { createInterface } from 'readline'
import type { ChildProcessWithoutNullStreams } from 'child_process'
import { spawnTool as spawn } from '../../../lib/spawn'

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void }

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

/** The payload of one `session/update` notification. */
export interface AcpUpdate {
  sessionUpdate: string
  [key: string]: unknown
}

/** A tool the agent wants to run, as ACP asks about it. */
export interface AcpPermissionRequest {
  sessionId: string
  toolCall: { toolCallId: string; title?: string; kind?: string; [key: string]: unknown }
  options: { optionId: string; name: string; kind: string }[]
}

/** The chosen option id, or null to cancel the tool. */
export type AcpPermissionAnswer = string | null

export interface AcpHandlers {
  /** Every `session/update` for any session; the prompt's `sessionId` filters them. */
  onUpdate?: (update: AcpUpdate) => void
  onPermission?: (request: AcpPermissionRequest) => Promise<AcpPermissionAnswer>
  /** The agent process ended: pending requests fail and the chat should stop. */
  onExit?: (error: Error) => void
}

interface Message {
  id?: number
  method?: string
  result?: unknown
  error?: { code?: number; message?: string; data?: { details?: unknown } }
  params?: unknown
}

/** One live DeepSeek Harness ACP process. */
export class AntigravityAcp {
  private proc: ChildProcessWithoutNullStreams
  private nextId = 1
  private pending = new Map<number, Pending>()
  private handlers: AcpHandlers
  private exited = false

  private constructor(proc: ChildProcessWithoutNullStreams, handlers: AcpHandlers) {
    this.proc = proc
    this.handlers = handlers
    createInterface({ input: proc.stdout }).on('line', (line) => this.onLine(line))
    proc.on('exit', () => this.fail(new Error('Antigravity stopped unexpectedly.')))
    proc.on('error', (e) => this.fail(e))
    // Writing after the process has exited fails here, not as an uncaught error.
    proc.stdin.on('error', (e) => this.fail(e))
  }

  /** Starts the agent. `command`, `args` and `env` are the caller's (see managed.ts). */
  static start(
    command: string,
    args: readonly string[],
    env: NodeJS.ProcessEnv,
    handlers: AcpHandlers = {}
  ): AntigravityAcp {
    return new AntigravityAcp(spawn(command, args, { env, stdio: 'pipe' }), handlers)
  }

  /** The ACP handshake. Antigravity's ACP server names itself and its auth methods. */
  initialize(timeoutMs = 120_000): Promise<AcpInitializeResult> {
    return this.request<AcpInitializeResult>(
      'initialize',
      {
        protocolVersion: 1,
        // DeepSeek runs its own tools on the local folder; Forge does not serve files.
        clientCapabilities: { fs: { readTextFile: false, writeTextFile: false } },
        clientInfo: { name: 'forge', version: '1' }
      },
      timeoutMs
    )
  }

  /** A new conversation in `cwd`; the reply carries its model and effort choices. */
  newSession(
    cwd: string,
    mcpServers: unknown[] = [],
    instructions: string | null = null,
    timeoutMs = 60_000
  ): Promise<AcpSession> {
    const params: Record<string, unknown> = { cwd, mcpServers }
    if (instructions) params._meta = { antigravity: { systemPrompt: { append: instructions } } }
    return this.request<AcpSession>('session/new', params, timeoutMs)
  }

  /** Picks a saved conversation back up; the reply carries its current choices. */
  async resumeSession(
    sessionId: string,
    cwd: string,
    mcpServers: unknown[] = [],
    instructions: string | null = null,
    timeoutMs = 60_000
  ): Promise<AcpSession> {
    // ACP's resume result carries the session's configuration, not its id: the
    // caller already knows which session it resumed.
    const params: Record<string, unknown> = { sessionId, cwd, mcpServers }
    if (instructions) params._meta = { antigravity: { systemPrompt: { append: instructions } } }
    const session = await this.request<Omit<AcpSession, 'sessionId'>>(
      'session/resume',
      params,
      timeoutMs
    )
    return { ...session, sessionId }
  }

  /** Sends one message and waits for the turn to end. Updates stream through `onUpdate`. */
  prompt(sessionId: string, text: string): Promise<{ stopReason?: string }> {
    // No timeout: a turn can think, run commands and edit files for a long while.
    return this.request<{ stopReason?: string }>('session/prompt', {
      sessionId,
      prompt: [{ type: 'text', text }]
    })
  }

  /** Picks a model, thinking level or mode advertised by `session/new`. */
  async setConfigOption(
    sessionId: string,
    configId: string,
    value: string
  ): Promise<AcpConfigOption[] | undefined> {
    const res = await this.request<{ configOptions?: AcpConfigOption[] }>(
      'session/set_config_option',
      { sessionId, configId, value }
    )
    return res.configOptions
  }

  /** Authenticates with one of the methods `initialize` advertised. */
  async authenticate(methodId: string, meta?: Record<string, unknown>): Promise<void> {
    await this.request('authenticate', { methodId, _meta: meta }, 120_000)
  }

  async closeSession(sessionId: string): Promise<void> {
    await this.request('session/close', { sessionId }, 10_000)
  }

  /** Stops the agent; the caller owns the chat's cancellation. */
  stop(): void {
    if (!this.exited) this.proc.kill()
  }

  private request<T>(method: string, params: unknown, timeoutMs = 0): Promise<T> {
    const id = this.nextId++
    return new Promise<T>((resolve, reject) => {
      const timer =
        timeoutMs > 0
          ? setTimeout(() => {
              this.pending.delete(id)
              reject(new Error(`Antigravity did not answer ${method} in time.`))
            }, timeoutMs)
          : null
      this.pending.set(id, {
        resolve: (v) => (timer && clearTimeout(timer), resolve(v as T)),
        reject: (e) => (timer && clearTimeout(timer), reject(e))
      })
      this.write({ jsonrpc: '2.0', id, method, params })
    })
  }

  private write(message: unknown): void {
    this.proc.stdin.write(JSON.stringify(message) + '\n')
  }

  private onLine(line: string): void {
    let message: Message
    try {
      message = JSON.parse(line) as Message
    } catch {
      return
    }
    // A response to one of ours.
    if (message.id !== undefined && message.method === undefined) {
      const pending = this.pending.get(message.id)
      if (!pending) return
      this.pending.delete(message.id)
      if (message.error) {
        const reason = message.error.message ?? 'Antigravity refused.'
        const details = message.error.data?.details
        pending.reject(new Error(details ? `${reason}: ${String(details)}` : reason))
      } else pending.resolve(message.result)
      return
    }
    // A request from the agent: permission for a tool, or something Forge doesn't serve.
    if (message.id !== undefined && message.method) {
      void this.answer(message.id, message.method, message.params)
      return
    }
    if (message.method === 'session/update') {
      const update = (message.params as { update?: AcpUpdate } | undefined)?.update
      if (update) this.handlers.onUpdate?.(update)
    }
  }

  private async answer(id: number, method: string, params: unknown): Promise<void> {
    try {
      if (method === 'session/request_permission') {
        const request = params as AcpPermissionRequest
        const optionId = (await this.handlers.onPermission?.(request)) ?? null
        this.write({
          jsonrpc: '2.0',
          id,
          result: optionId
            ? { outcome: { outcome: 'selected', optionId } }
            : { outcome: { outcome: 'cancelled' } }
        })
        return
      }
      this.write({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Forge does not handle ${method}.` }
      })
    } catch (e) {
      this.write({ jsonrpc: '2.0', id, error: { code: -32603, message: (e as Error).message } })
    }
  }

  private fail(error: Error): void {
    if (this.exited) return
    this.exited = true
    for (const pending of this.pending.values()) pending.reject(error)
    this.pending.clear()
    this.handlers.onExit?.(error)
  }
}
