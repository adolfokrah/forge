import type { ChildProcessWithoutNullStreams } from 'child_process'
import { spawnTool as spawn } from '../../../lib/spawn'
import { createInterface } from 'readline'
import { app } from 'electron'

// Minimal client for `codex app-server`: newline-delimited JSON-RPC over stdio,
// the protocol OpenAI's own apps use. Message shapes come from
// `codex app-server generate-ts`; only the fields Forge reads are typed here.

type Pending = { resolve: (v: unknown) => void; reject: (e: Error) => void }
type NotificationHandler = (method: string, params: unknown) => void
/** Answers a request the server sends us (e.g. an approval). */
type RequestHandler = (method: string, params: unknown) => unknown

export class CodexAppServer {
  private proc: ChildProcessWithoutNullStreams
  private nextId = 1
  private pending = new Map<number, Pending>()
  private notificationHandlers: NotificationHandler[] = []
  private requestHandler: RequestHandler = () => null

  private constructor(binary: string, env: NodeJS.ProcessEnv, args: string[]) {
    this.proc = spawn(binary, ['app-server', ...args], { env, stdio: 'pipe' })
    createInterface({ input: this.proc.stdout }).on('line', (line) => this.onLine(line))
    this.proc.on('exit', () => this.failAll(new Error('Codex stopped unexpectedly')))
    this.proc.on('error', (e) => this.failAll(e))
    // Writing after Codex has exited fails here, not as an uncaught error.
    this.proc.stdin.on('error', (e) => this.failAll(e))
  }

  /** Starts `codex app-server`; `args` are extra config flags (see isolation.ts). */
  static async start(
    binary: string,
    env: NodeJS.ProcessEnv,
    args: string[] = []
  ): Promise<CodexAppServer> {
    const server = new CodexAppServer(binary, env, args)
    await server.request('initialize', {
      clientInfo: { name: 'forge', title: 'Forge', version: app.getVersion() },
      // Codex's newer fields (e.g. approvalsReviewer) are only sent to clients that ask.
      capabilities: { experimentalApi: true }
    })
    server.notify('initialized')
    return server
  }

  request<T>(method: string, params: unknown = {}, timeoutMs = 15_000): Promise<T> {
    const id = this.nextId++
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id)
        reject(new Error(`Codex did not answer ${method} in time`))
      }, timeoutMs)
      this.pending.set(id, {
        resolve: (v) => (clearTimeout(timer), resolve(v as T)),
        reject: (e) => (clearTimeout(timer), reject(e))
      })
      this.write({ method, id, params })
    })
  }

  onNotification(handler: NotificationHandler): void {
    this.notificationHandlers.push(handler)
  }

  onRequest(handler: RequestHandler): void {
    this.requestHandler = handler
  }

  onExit(handler: () => void): void {
    this.proc.on('exit', handler)
  }

  notify(method: string, params?: unknown): void {
    this.write(params === undefined ? { method } : { method, params })
  }

  close(): void {
    this.proc.kill()
  }

  private write(msg: object): void {
    if (!this.proc.stdin.writable) return
    this.proc.stdin.write(JSON.stringify(msg) + '\n')
  }

  private onLine(line: string): void {
    let msg: {
      id?: number | string
      method?: string
      params?: unknown
      result?: unknown
      error?: { message?: string }
    }
    try {
      msg = JSON.parse(line)
    } catch {
      return
    }
    // A request from the server: it has both an id and a method. Answer it.
    if (msg.id !== undefined && msg.method) {
      // Handlers may wait for the person (questions, approvals), so answer when ready.
      const id = msg.id
      const method = msg.method
      void Promise.resolve()
        .then(() => this.requestHandler(method, msg.params))
        .catch(() => null)
        .then((result) => this.write({ id, result: result ?? null }))
      return
    }
    // A notification: a method without an id.
    if (msg.method) {
      for (const h of this.notificationHandlers) h(msg.method, msg.params)
      return
    }
    if (typeof msg.id !== 'number') return
    const p = this.pending.get(msg.id)
    if (!p) return
    this.pending.delete(msg.id)
    if (msg.error) p.reject(new Error(msg.error.message ?? 'Codex returned an error'))
    else p.resolve(msg.result)
  }

  private failAll(e: Error): void {
    for (const p of this.pending.values()) p.reject(e)
    this.pending.clear()
  }
}

/** Starts an app-server, runs `fn`, and always shuts it down. */
export async function withAppServer<T>(
  binary: string,
  env: NodeJS.ProcessEnv,
  fn: (s: CodexAppServer) => Promise<T>
): Promise<T> {
  const server = await CodexAppServer.start(binary, env)
  try {
    return await fn(server)
  } finally {
    server.close()
  }
}
