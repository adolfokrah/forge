import { spawnTool } from './spawn'

export interface RunResult {
  code: number
  stdout: string
  stderr: string
}

export interface RunOptions {
  env?: NodeJS.ProcessEnv
  cwd?: string
  timeoutMs?: number
  input?: string
  /** Stops the program early (for example, when another sign-in replaces this one). */
  signal?: AbortSignal
}

/**
 * Runs a program without a shell and never throws on a non-zero exit.
 * Arguments are passed as an array, so nothing is interpreted by a shell
 * (on Windows, cross-spawn quotes them for .cmd tools such as npm).
 */
export function run(file: string, args: string[], opts: RunOptions = {}): Promise<RunResult> {
  return new Promise((resolve) => {
    let stdout = ''
    let stderr = ''
    let done = false
    let proc: ReturnType<typeof spawnTool>
    try {
      proc = spawnTool(file, args, { env: opts.env, cwd: opts.cwd, stdio: 'pipe' })
    } catch (e) {
      resolve({ code: 1, stdout, stderr: (e as Error).message })
      return
    }
    const finish = (code: number): void => {
      if (done) return
      done = true
      clearTimeout(timer)
      opts.signal?.removeEventListener('abort', onAbort)
      resolve({ code, stdout, stderr })
    }
    const onAbort = (): void => {
      proc.kill()
      finish(1)
    }
    const timer = setTimeout(() => {
      proc.kill()
      finish(1)
    }, opts.timeoutMs ?? 10_000)
    if (opts.signal?.aborted) {
      proc.kill()
      return finish(1)
    }
    opts.signal?.addEventListener('abort', onAbort, { once: true })
    const cap = (chunk: Buffer, into: 'out' | 'err'): void => {
      const text = chunk.toString()
      if (into === 'out') stdout = (stdout + text).slice(-4 * 1024 * 1024)
      else stderr = (stderr + text).slice(-4 * 1024 * 1024)
    }
    // A program that prompts (Claude's logout asks to confirm) gets an answer instead of
    // waiting forever on an open stdin.
    if (opts.input !== undefined) {
      proc.stdin.on('error', () => undefined)
      proc.stdin.end(opts.input)
    }
    proc.stdout.on('data', (d: Buffer) => cap(d, 'out'))
    proc.stderr.on('data', (d: Buffer) => cap(d, 'err'))
    proc.on('error', (e) => {
      stderr += e.message
      finish(1)
    })
    proc.on('close', (code) => finish(code ?? 1))
  })
}
