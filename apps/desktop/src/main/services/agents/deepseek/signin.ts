import { shell } from 'electron'
import { createServer } from 'net'
import { createInterface } from 'readline'
import { readFile, rm } from 'fs/promises'
import { join } from 'path'
import { spawnTool as spawn } from '../../../lib/spawn'
import { progress } from '../../system/setup-progress'
import { DSH_HOME } from './launch'
import { managedDeepSeek } from './install'

// Signing in to DeepSeek: the browser authorization lives in DeepSeek Harness's own
// Web UI. Forge starts that UI against its own harness home, opens the tokenized
// address it prints, and waits for the account grant to appear in the home's
// credentials. Nothing is typed through Forge and no key is involved.

const TARGET = 'deepseek-login' as const
const WAIT_MS = 10 * 60_000
/** The account sign-in record DeepSeek Harness writes (see its credentials seam). */
const ACCOUNT_RECORD = /^\s*deepseek-account-platform\/default:/m

const credentialsPath = (home: string): string => join(home, '.credentials.yaml')

/** True when a harness home's credentials hold the DeepSeek account sign-in. */
export function hasAccountGrant(credentials: string): boolean {
  return ACCOUNT_RECORD.test(credentials)
}

/** True when Forge's harness home is signed in to DeepSeek. */
export async function accountSignedIn(home = DSH_HOME): Promise<boolean> {
  const text = await readFile(credentialsPath(home), 'utf8').catch(() => null)
  return text !== null && hasAccountGrant(text)
}

/** Signs Forge's harness out of the DeepSeek account; the next run asks again. */
export async function signOutDeepSeek(home = DSH_HOME): Promise<void> {
  await rm(join(home, '.credentials.yaml'), { force: true })
}

/** The tokenized address `dsh --profile web` prints, or null. */
export function webUrlFrom(line: string): string | null {
  return /dsh web:\s*(http:\/\/\S+)/.exec(line)?.[1] ?? null
}

/** A local port the Web UI can listen on. */
function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : 0
      server.close(() => (port ? resolve(port) : reject(new Error('No free port.'))))
    })
  })
}

let running: Promise<void> | null = null

/** Opens DeepSeek's browser sign-in against Forge's harness home and waits for it. */
export function startDeepseekSignIn(): Promise<void> {
  running ??= doStartSignIn().finally(() => (running = null))
  return running
}

async function doStartSignIn(): Promise<void> {
  progress({
    target: TARGET,
    state: 'waiting',
    percent: null,
    message: 'Opening your browser…'
  })
  let web: ReturnType<typeof spawn> | null = null
  try {
    if (await accountSignedIn()) {
      progress({ target: TARGET, state: 'done', percent: null, message: 'Signed in.' })
      return
    }
    const own = await managedDeepSeek()
    if (!own) throw new Error('Set DeepSeek up first, then sign in.')

    const port = await freePort()
    web = spawn(own.node, [own.launcher, '--profile', 'web', '--no-open', '--port', String(port)], {
      env: { ...process.env, DSH_HOME },
      stdio: ['ignore', 'pipe', 'pipe']
    })
    const url = await firstUrl(web.stdout, port, 120_000)
    await shell.openExternal(url)
    progress({
      target: TARGET,
      state: 'waiting',
      percent: null,
      message: 'Sign in with your DeepSeek account in your browser, then come back.'
    })

    const end = Date.now() + WAIT_MS
    while (Date.now() < end) {
      await new Promise((r) => setTimeout(r, 2000))
      if (await accountSignedIn()) {
        progress({ target: TARGET, state: 'done', percent: null, message: 'Signed in.' })
        return
      }
    }
    throw new Error('Sign-in timed out. Try again when you’re ready.')
  } catch (e) {
    progress({
      target: TARGET,
      state: 'failed',
      percent: null,
      message: (e as Error).message
    })
    throw e
  } finally {
    web?.kill()
  }
}

/** The first sign-in URL the Web UI prints, checked to be this machine and this port. */
function firstUrl(stdout: NodeJS.ReadableStream, port: number, timeoutMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('DeepSeek’s sign-in page didn’t start.'))
    }, timeoutMs)
    const lines = createInterface({ input: stdout })
    lines.on('line', (line) => {
      const url = webUrlFrom(line)
      if (!url) return
      try {
        const parsed = new URL(url)
        if (parsed.port !== String(port) || !['127.0.0.1', 'localhost'].includes(parsed.hostname))
          return
        clearTimeout(timer)
        lines.close()
        resolve(url)
      } catch {
        // not a URL we would open
      }
    })
  })
}
