import type { AgentStatus } from '@shared/models'
import { run } from '../../../lib/process'
import { museProgram } from './program'

/** "not logged in: run `muse login` first": what `muse usage` says before anyone signs in. */
export function signedInFrom(code: number, text: string): boolean | null {
  if (/not logged in/i.test(text)) return false
  return code === 0 ? true : null
}

/** Muse Code on this computer, and whether it is signed in (a Meta account or META_API_KEY). */
export async function detectMuse(userEnv: NodeJS.ProcessEnv): Promise<AgentStatus> {
  const prog = await museProgram(userEnv)
  if (!prog) return { id: 'muse', installed: false }
  const [ver, usage] = await Promise.all([
    run(prog.bin, ['--version'], { env: prog.env, timeoutMs: 20_000 }),
    run(prog.bin, ['usage'], { env: prog.env, timeoutMs: 20_000 })
  ])
  return {
    id: 'muse',
    installed: true,
    path: prog.bin,
    version: ver.stdout.match(/\d+\.\d+\.\d+/)?.[0] ?? prog.version,
    loggedIn: signedInFrom(usage.code, `${usage.stdout}\n${usage.stderr}`),
    account: null,
    plan: null,
    managed: prog.managed
  }
}
