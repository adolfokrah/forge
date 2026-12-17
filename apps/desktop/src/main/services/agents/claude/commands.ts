import type { HarnessCommand } from '@forge/harness'
import { claudeInitialize } from './initialize'

/** Claude Code's own commands that make sense from Forge's chat box. */
const BUILT_IN = new Set(['compact', 'review', 'init', 'security-review', 'context', 'cost'])

/** Claude Code's commands and skills for the "/" menu, from its `initialize` reply. */
export async function claudeCommands(
  binary: string,
  env: NodeJS.ProcessEnv,
  cwd: string,
  projectSkills: Set<string>
): Promise<HarnessCommand[]> {
  const list: HarnessCommand[] = []
  for (const c of (await claudeInitialize(binary, env, cwd)).commands) {
    if (projectSkills.has(c.name)) continue
    list.push({
      name: c.name,
      description: c.description ?? '',
      source: c.name.startsWith('forge:')
        ? 'forge'
        : /^[a-z-]+$/.test(c.name) && BUILT_IN.has(c.name)
          ? 'built-in'
          : 'yours'
    })
  }
  return list
}
