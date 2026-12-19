import type { AgentStatus } from '@shared/models'
import { run } from '../../../lib/process'
import { grokProgram } from './program'
import { parseGrokModels } from './models'

/** The account's models from the last check (`grok models`), for the picker. */
export let grokModelIds: string[] = []

/** "You are not authenticated.": what `grok models` says before anyone signs in. */
export function signedInFrom(code: number, text: string): boolean | null {
  if (/not authenticated|authentication required/i.test(text)) return false
  return code === 0 ? true : null
}

/** Grok on this computer, and whether it is signed in (a Grok account or an xAI API key). */
export async function detectGrok(userEnv: NodeJS.ProcessEnv): Promise<AgentStatus> {
  const prog = await grokProgram(userEnv)
  if (!prog) return { id: 'grok', installed: false }
  const [ver, models] = await Promise.all([
    run(prog.bin, ['--version'], { env: prog.env, timeoutMs: 20_000 }),
    run(prog.bin, ['models'], { env: prog.env, timeoutMs: 20_000 })
  ])
  const text = `${models.stdout}\n${models.stderr}`
  grokModelIds = parseGrokModels(text)
  return {
    id: 'grok',
    installed: true,
    path: prog.bin,
    version: ver.stdout.match(/\d+\.\d+\.\d+/)?.[0] ?? prog.version,
    loggedIn: signedInFrom(models.code, text),
    account: null,
    plan: null,
    managed: prog.managed
  }
}
