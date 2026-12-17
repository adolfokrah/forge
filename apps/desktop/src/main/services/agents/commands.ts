import type { SlashCommandInfo } from '@shared/models'
import { getProject } from '../projects/store'
import { listSkills } from '../settings/project-settings'
import { getUserEnv } from './shell-env'
import { harnessForModel } from './harnesses'

// Everything the composer's "/" menu can run: the AI's own commands and skills
// (built in, Forge's, the person's, the project's), whichever AI is picked.

const CACHE_MS = 5 * 60_000
const cache = new Map<string, { at: number; list: SlashCommandInfo[] }>()

const order: Record<SlashCommandInfo['source'], number> = {
  project: 0,
  forge: 1,
  yours: 2,
  'built-in': 3
}

function sorted(list: SlashCommandInfo[]): SlashCommandInfo[] {
  const seen = new Set<string>()
  return list
    .filter((c) => !seen.has(c.name) && seen.add(c.name))
    .sort((a, b) => order[a.source] - order[b.source] || a.name.localeCompare(b.name))
}

export async function listCommands(
  projectId: string,
  modelId: string
): Promise<SlashCommandInfo[]> {
  const project = await getProject(projectId)
  const harness = harnessForModel(modelId)
  const agent = harness.id
  const key = `${projectId}:${agent}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.list

  const env = await getUserEnv()
  const projectSkills = new Set((await listSkills(project.path)).map((s) => s.slug))
  const list: SlashCommandInfo[] = (await listSkills(project.path)).map((s) => ({
    name: s.slug,
    description: s.description,
    source: 'project'
  }))

  // The AI's own commands and skills; an AI without a list (an ACP agent) has only these.
  list.push(...((await harness.commands?.(project.path, env, projectSkills)) ?? []))

  const result = sorted(list)
  cache.set(key, { at: Date.now(), list: result })
  return result
}
