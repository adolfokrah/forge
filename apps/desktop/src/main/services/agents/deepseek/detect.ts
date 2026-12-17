import type { AgentStatus } from '@shared/models'
import { managedDeepSeek } from './install'
import { accountSignedIn } from './signin'

/** DeepSeek Harness, once Forge's copy is installed. */
export async function detectDeepSeek(): Promise<AgentStatus> {
  const own = await managedDeepSeek()
  if (!own) return { id: 'deepseek', installed: false }
  return {
    id: 'deepseek',
    installed: true,
    path: own.launcher,
    version: own.version,
    loggedIn: await accountSignedIn(),
    account: null,
    plan: null,
    managed: true
  }
}
