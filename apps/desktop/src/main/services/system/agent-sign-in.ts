import { run } from '../../lib/process'
import { spawnTool as spawn } from '../../lib/spawn'
import { parseAuthStatus } from '../agents/claude/detect'
import { openLoginTerminal } from '../agents/terminal-login'
import { progress, runWithProgress } from './setup-progress'

// Signing the AI programs in to their own accounts: in the browser, or in a terminal.

/** Opens the AI's own sign-in in the browser; finishes when the person has signed in. */
/**
 * The AI's own account sign-in (Claude account or ChatGPT), run unmodified: the program
 * opens the browser and receives the answer through its own local callback. Forge only
 * starts it and shows its progress; it never reads, relays or types a code or token.
 */
/** The browser sign-in each AI is waiting on, so a terminal sign-in can end it. */
const browserSignIns = new Map<'claude' | 'codex', ReturnType<typeof spawn>>()

export async function signIn(
  agent: 'claude' | 'codex',
  binary: string,
  env: NodeJS.ProcessEnv
): Promise<void> {
  const target = agent === 'claude' ? 'claude-login' : 'codex-login'
  progress({
    target,
    state: 'waiting',
    percent: null,
    message: 'Finish signing in in your browser…'
  })
  try {
    const args = agent === 'claude' ? ['auth', 'login', '--claudeai'] : ['login']
    await runWithProgress(target, binary, args, env, 15 * 60_000, (proc) =>
      browserSignIns.set(agent, proc)
    )
    progress({ target, state: 'done', percent: null, message: 'Signed in.' })
  } catch (e) {
    // Ended because the terminal sign-in finished first: that one reports.
    if (browserSignIns.get(agent)?.killed) return
    progress({
      target,
      state: 'failed',
      percent: null,
      message: `${(e as Error).message} You can also sign in in a terminal.`
    })
  } finally {
    browserSignIns.delete(agent)
  }
}

/** Whether the program says it is signed in. */
async function signedIn(
  agent: 'claude' | 'codex',
  binary: string,
  env: NodeJS.ProcessEnv
): Promise<boolean> {
  if (agent === 'claude') {
    const res = await run(binary, ['auth', 'status', '--json'], { env, timeoutMs: 15_000 })
    return parseAuthStatus(res.stdout).loggedIn === true
  }
  const res = await run(binary, ['login', 'status'], { env, timeoutMs: 15_000 })
  return res.code === 0
}

const watching = new Set<'claude' | 'codex'>()

/**
 * "Sign in in a terminal" (terminal-login.ts): opens the computer's own terminal running
 * the program's login, then checks every few seconds (for up to 15 minutes) until the
 * program says it is signed in. Forge never sees what's typed there.
 */
export async function signInInTerminal(
  agent: 'claude' | 'codex',
  binary: string,
  env: NodeJS.ProcessEnv
): Promise<{ opened: boolean; command: string }> {
  const target = agent === 'claude' ? 'claude-login' : 'codex-login'
  const result = await openLoginTerminal(agent, binary, env)
  progress({
    target,
    state: 'waiting',
    percent: null,
    message: result.opened
      ? 'Finish signing in in the terminal window…'
      : 'Run the command below in a terminal, then come back.'
  })
  if (watching.has(agent)) return result
  watching.add(agent)
  void (async () => {
    const end = Date.now() + 15 * 60_000
    try {
      while (Date.now() < end) {
        await new Promise((r) => setTimeout(r, 4000))
        if (await signedIn(agent, binary, env).catch(() => false)) {
          const browser = browserSignIns.get(agent)
          if (browser && !browser.killed) browser.kill()
          progress({ target, state: 'done', percent: null, message: 'Signed in.' })
          return
        }
      }
      progress({
        target,
        state: 'failed',
        percent: null,
        message: 'Forge didn’t see a sign-in. Try again when you’re ready.'
      })
    } finally {
      watching.delete(agent)
    }
  })()
  return result
}
