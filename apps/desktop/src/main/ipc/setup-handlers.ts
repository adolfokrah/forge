import { ipcMain } from 'electron'
import { z } from 'zod'
import { toResult, err } from '../lib/result'
import { detectTools, install, signIn } from '../services/system/toolchain'
import { getUserEnv } from '../services/agents/shell-env'
import { findAgentBinary } from '../services/agents/locations'

const Target = z.enum(['git', 'node', 'claude', 'codex'])
const Agent = z.enum(['claude', 'codex'])

export function registerSetupHandlers(): void {
  ipcMain.handle('setup:tools', () => toResult('SETUP_TOOLS_FAILED', detectTools))

  // Installs run in the background; progress arrives as setup:progress events.
  ipcMain.handle('setup:install', async (_e, target: unknown) => {
    const t = Target.safeParse(target)
    if (!t.success) return err('Unknown tool.', 'INVALID_TOOL')
    void install(t.data)
    return toResult('SETUP_INSTALL_FAILED', async () => null)
  })

  ipcMain.handle('setup:sign-in', async (_e, agent: unknown) => {
    const a = Agent.safeParse(agent)
    if (!a.success) return err('Unknown AI.', 'INVALID_AGENT')
    return toResult('SETUP_SIGN_IN_FAILED', async () => {
      const binary = await findAgentBinary(a.data, await getUserEnv())
      if (!binary) throw new Error('Install it first.')
      void signIn(a.data, binary)
      return null
    })
  })
}
