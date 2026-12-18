// ACP v1 over stdio: the Agent Client Protocol editors use to drive a coding agent
// (`agy acp`, `dsh --profile acp`, `opencode acp`, `grok agent stdio`…).
// Newline-delimited JSON-RPC: the client asks, the agent streams `session/update`
// notifications and asks for permission before tools. Only what Forge needs is typed
// here; the ACP schema owns the rest.

import { createInterface } from 'readline'
import type { ChildProcessWithoutNullStreams } from 'child_process'

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void }

/** The least every `session/new` reply carries. */
export interface AcpSessionBase {
  sessionId: string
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

/** What differs between ACP agents, for the client. */
export interface AcpAgentInfo {
  /** How errors refer to the agent ("Antigravity stopped unexpectedly."). */
  name: string
  /**
   * The session `_meta` that gives the agent Forge's instructions, for agents with a way
   * to add to their system prompt. Without one, instructions go with the first message.
   */
  instructionsMeta?: (instructions: string) => Record<string, unknown>
  /** Forge's instructions reach the agent when it starts (its own config): never in messages. */
  instructionsAtLaunch?: boolean
}

/** One live ACP agent process. */
export class AcpClient<
  Session extends AcpSessionBase = AcpSessionBase,
  Init = Record<string, unknown>
> {
  private proc: ChildProcessWithoutNullStreams
  private nextId = 1
  private pending = new Map<number, Pending>()
  private handlers: AcpHandlers
  private exited = false
  private readonly name: string
  private readonly info: AcpAgentInfo

  constructor(proc: ChildProcessWithoutNullStreams, handlers: AcpHandlers, info: AcpAgentInfo) {
    this.proc = proc
    this.handlers = handlers
    this.info = info
    const name = info.name
    this.name = name
    createInterface({ input: proc.stdout }).on('line', (line) => this.onLine(line))
    proc.on('exit', () => this.fail(new Error(`${name} stopped unexpectedly.`)))
    proc.on('error', (e) => this.fail(e))
    // Writing after the process has exited fails here, not as an uncaught error.
    proc.stdin.on('error', (e) => this.fail(e))
  }

  /** The ACP handshake. The agent names itself, its capabilities and its auth methods. */
  initialize(timeoutMs = 120_000): Promise<Init> {
    return this.request<Init>(
      'initialize',
      {
        protocolVersion: 1,
        // The agent runs its own tools on the local folder; Forge does not serve files.
        clientCapabilities: { fs: { readTextFile: false, writeTextFile: false } },
        clientInfo: { name: 'forge', version: '1' }
      },
      timeoutMs
    )
  }

  /** Whether the agent takes Forge's instructions with the session (see AcpAgentInfo). */
  get takesInstructions(): boolean {
    return !!this.info.instructionsMeta || !!this.info.instructionsAtLaunch
  }

  /** A new conversation in `cwd`; the reply carries its model and effort choices. */
  newSession(
    cwd: string,
    mcpServers: unknown[] = [],
    instructions: string | null = null,
    timeoutMs = 60_000
  ): Promise<Session> {
    const params: Record<string, unknown> = { cwd, mcpServers }
    const meta = this.meta(instructions)
    if (meta) params._meta = meta
    return this.request<Session>('session/new', params, timeoutMs)
  }

  /** Picks a saved conversation back up; the reply carries its current choices. */
  async resumeSession(
    sessionId: string,
    cwd: string,
    mcpServers: unknown[] = [],
    instructions: string | null = null,
    timeoutMs = 60_000
  ): Promise<Session> {
    // ACP's resume result carries the session's configuration, not its id: the
    // caller already knows which session it resumed.
    const params: Record<string, unknown> = { sessionId, cwd, mcpServers }
    const meta = this.meta(instructions)
    if (meta) params._meta = meta
    const session = await this.request<Omit<Session, 'sessionId'>>(
      'session/resume',
      params,
      timeoutMs
    )
    return { ...session, sessionId } as Session
  }

  /** Sends one message and waits for the turn to end. Updates stream through `onUpdate`. */
  prompt(
    sessionId: string,
    text: string,
    images: { mimeType: string; data: string }[] = []
  ): Promise<{ stopReason?: string }> {
    // No timeout: a turn can think, run commands and edit files for a long while.
    return this.request<{ stopReason?: string }>('session/prompt', {
      sessionId,
      prompt: [
        ...images.map((i) => ({ type: 'image', mimeType: i.mimeType, data: i.data })),
        { type: 'text', text }
      ]
    })
  }

  /** Picks a model, thinking level or mode advertised by `session/new`; returns the options after it. */
  async setConfigOption(
    sessionId: string,
    configId: string,
    value: string
  ): Promise<unknown[] | undefined> {
    const res = await this.request<{ configOptions?: unknown[] }>('session/set_config_option', {
      sessionId,
      configId,
      value
    })
    return res?.configOptions
  }

  /** Authenticates with one of the methods `initialize` advertised. */
  async authenticate(methodId: string, meta?: Record<string, unknown>): Promise<void> {
    await this.request('authenticate', { methodId, _meta: meta }, 120_000)
  }

  async closeSession(sessionId: string): Promise<void> {
    await this.request('session/close', { sessionId }, 10_000)
  }

  /**
   * Asks the agent to end the session's turn (ACP's `session/cancel`): it stops working
   * and the turn ends with stopReason "cancelled", so the session is clean to resume.
   */
  cancel(sessionId: string): void {
    if (!this.exited)
      this.write({ jsonrpc: '2.0', method: 'session/cancel', params: { sessionId } })
  }

  /** Stops the agent; the caller owns the chat's cancellation. */
  stop(): void {
    if (!this.exited) this.proc.kill()
  }

  private meta(instructions: string | null): Record<string, unknown> | null {
    return instructions && this.info.instructionsMeta
      ? this.info.instructionsMeta(instructions)
      : null
  }

  private request<T>(method: string, params: unknown, timeoutMs = 0): Promise<T> {
    const id = this.nextId++
    return new Promise<T>((resolve, reject) => {
      const timer =
        timeoutMs > 0
          ? setTimeout(() => {
              this.pending.delete(id)
              reject(new Error(`${this.name} did not answer ${method} in time.`))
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
        const reason = message.error.message ?? `${this.name} refused.`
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
