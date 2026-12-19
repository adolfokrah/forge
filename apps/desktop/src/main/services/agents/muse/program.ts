import type { AgentProgram } from '../locations'
import { DEV } from '../locations'
import { agentEnv } from '../agent-env'
import { which } from '../shell-env'
import { managedMuse } from './install'

/** Muse's environment: the person's own, with updates off so the pinned copy stays. */
function museEnv(userEnv: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  return { ...agentEnv('muse', userEnv), MUSE_NO_AUTO_UPDATE: '1' }
}

/**
 * The Muse program Forge runs: its own pinned copy. While developing Forge, a `muse` on
 * PATH is used when Forge's copy isn't set up yet.
 */
export async function museProgram(
  userEnv: NodeJS.ProcessEnv,
  opts: { allowInstalled?: boolean } = {}
): Promise<AgentProgram | null> {
  const env = museEnv(userEnv)
  const own = await managedMuse()
  if (own) return { bin: own.bin, env, version: own.version, managed: true }
  if (!(opts.allowInstalled ?? DEV)) return null
  const bin = await which('muse', env)
  if (!bin) return null
  console.log(`[forge] Using the installed muse at ${bin} (Forge's own copy isn't set up).`)
  return { bin, env, version: null, managed: false }
}
