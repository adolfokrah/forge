import { randomUUID } from 'crypto'
import { join } from 'path'
import type { Turn } from '@forge/harness'
import { spawnTool } from '../../lib/spawn'
import { harnessFor } from './harnesses'
import { FORGE_PLUGIN_DIR } from './instructions'
import { listModels } from './models'
import { detectAgents } from './registry'
import { getUserEnv, RUNTIME_DIR } from './shell-env'

const TIMEOUT_MS = 90_000

/**
 * Asks the person's AI one short question outside any chat (a title, a summary) and
 * returns its text reply. No tools, no saved conversation; any question it tries to ask
 * the person is declined. Throws when the model can't run or takes too long.
 */
export async function askOnce(opts: {
  cwd: string
  modelId: string
  instructions: string
  prompt: string
}): Promise<string> {
  const model = (await listModels(await detectAgents())).find((m) => m.id === opts.modelId)
  if (!model?.available) throw new Error(model?.note ?? 'That model is not available right now.')
  const harness = harnessFor(model.agent)
  const prog = await harness.locate(await getUserEnv())
  if (!prog) throw new Error(`${harness.meta.product} isn’t set up yet.`)
  const notReady = harness.checkProgram?.(prog)
  if (notReady) throw new Error(notReady)

  let text = ''
  let failed: string | null = null
  const turn: Turn = {
    cwd: opts.cwd,
    prompt: opts.prompt,
    images: [],
    recap: null,
    missed: null,
    instructions: opts.instructions,
    model: model.id,
    effort: 'low',
    permissions: 'ask',
    tools: { pluginDirs: [], skillRoots: [], mcp: [], alwaysTools: [] },
    forgePluginDir: FORGE_PLUGIN_DIR,
    otherProjects: [],
    ask: () => ({ id: randomUUID(), answer: Promise.resolve(null) }),
    onEvent: (e) => {
      if (e.type === 'text') text += e.delta
      if (e.type === 'done' && !e.ok) failed = e.message ?? 'The AI couldn’t answer.'
    }
  }
  const run = await harness.run(turn, prog, {
    spawn: spawnTool,
    dataDir: join(RUNTIME_DIR, 'harnesses', harness.id)
  })
  let timer: NodeJS.Timeout | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      run.cancel()
      reject(new Error('The AI took too long to answer.'))
    }, TIMEOUT_MS)
  })
  try {
    await Promise.race([run.done, timeout])
  } finally {
    clearTimeout(timer)
  }
  if (failed && !text.trim()) throw new Error(failed)
  return text.trim()
}
