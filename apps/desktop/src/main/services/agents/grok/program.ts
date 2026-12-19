import type { AgentProgram } from '../locations'
import { DEV } from '../locations'
import { agentEnv } from '../agent-env'
import { which } from '../shell-env'
import { managedGrok } from './install'

/** Grok's environment: the person's own, with its self-updater off so the pinned copy stays. */
function grokEnv(userEnv: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return { ...agentEnv('grok', userEnv), GROK_DISABLE_AUTOUPDATER: '1' }
}

/**
 * The Grok program Forge runs: its own pinned copy. While developing Forge, a `grok` on
 * PATH is used when Forge's copy isn't set up yet.
 */
export async function grokProgram(
  userEnv: NodeJS.ProcessEnv,
  opts: { allowInstalled?: boolean } = {}
): Promise<AgentProgram | null> {
  const env = grokEnv(userEnv)
  const own = await managedGrok()
  if (own) return { bin: own.bin, env, version: own.version, managed: true }
  if (!(opts.allowInstalled ?? DEV)) return null
  const bin = await which('grok', env)
  if (!bin) return null
  console.log(`[forge] Using the installed grok at ${bin} (Forge's own copy isn't set up).`)
  return { bin, env, version: null, managed: false }
}
