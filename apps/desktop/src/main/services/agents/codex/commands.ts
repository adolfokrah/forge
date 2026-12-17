import { join } from 'path'
import type { HarnessCommand } from '@forge/harness'
import { FORGE_PLUGIN_DIR } from '../instructions'
import { withAppServer } from './app-server'

/** Codex's skills for the "/" menu (Forge's, the person's and the project's), from `skills/list`. */
export async function codexCommands(
  binary: string,
  env: NodeJS.ProcessEnv,
  cwd: string,
  projectSkills: Set<string>
): Promise<HarnessCommand[]> {
  const list: HarnessCommand[] = []
  const forgeRoot = join(FORGE_PLUGIN_DIR, 'skills')
  const res = await withAppServer(binary, env, async (s) => {
    await s.request('skills/extraRoots/set', { extraRoots: [forgeRoot] }).catch(() => null)
    return s.request<{
      data: { skills: { name: string; description: string; path: string; enabled: boolean }[] }[]
    }>('skills/list', { cwds: [cwd] })
  }).catch(() => ({ data: [] }))
  for (const entry of res.data)
    for (const sk of entry.skills) {
      if (!sk.enabled || projectSkills.has(sk.name)) continue
      list.push({
        name: sk.name,
        description: sk.description,
        source: sk.path.startsWith(forgeRoot)
          ? 'forge'
          : sk.path.startsWith(cwd)
            ? 'project'
            : 'yours'
      })
    }
  return list
}
