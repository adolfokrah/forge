import { spawnTool as spawn } from '../../lib/spawn'
import { createInterface } from 'readline'
import { join } from 'path'
import type { SlashCommandInfo } from '@shared/models'
import { getProject } from '../projects/store'
import { listSkills } from '../settings/project-settings'
import { FORGE_PLUGIN_DIR } from './instructions'
import { getUserEnv } from './shell-env'
import { findAgentBinary } from './locations'
import { claudeOptions } from './models'
import { detectAgents } from './registry'
import { withAppServer } from './codex/app-server'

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

/** Claude lists its commands in reply to `initialize`, before any model call. */
function claudeCommands(
  binary: string,
  env: NodeJS.ProcessEnv,
  cwd: string
): Promise<{ name: string; description: string }[]> {
  return new Promise((resolve) => {
    const proc = spawn(
      binary,
      [
        '-p',
        '--output-format',
        'stream-json',
        '--input-format',
        'stream-json',
        '--verbose',
        '--plugin-dir',
        FORGE_PLUGIN_DIR
      ],
      { cwd, env, stdio: 'pipe' }
    )
    const timer = setTimeout(() => finish([]), 20_000)
    function finish(list: { name: string; description: string }[]): void {
      clearTimeout(timer)
      proc.kill('SIGTERM')
      resolve(list)
    }
    proc.on('error', () => finish([]))
    proc.stdin.on('error', () => null)
    createInterface({ input: proc.stdout }).on('line', (line) => {
      try {
        const m = JSON.parse(line)
        if (m.type === 'control_response' && m.response?.request_id === 'commands')
          finish(m.response.response?.commands ?? [])
      } catch {
        // not JSON: ignore
      }
    })
    proc.stdin.write(
      JSON.stringify({
        type: 'control_request',
        request_id: 'commands',
        request: { subtype: 'initialize' }
      }) + '\n'
    )
  })
}

export async function listCommands(
  projectId: string,
  modelId: string
): Promise<SlashCommandInfo[]> {
  const project = await getProject(projectId)
  const agents = await detectAgents()
  const agent = claudeOptions(agents.find((a) => a.id === 'claude')).some((m) => m.id === modelId)
    ? 'claude'
    : 'codex'
  const key = `${projectId}:${agent}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.list

  const env = await getUserEnv()
  const binary = await findAgentBinary(agent, env)
  const projectSkills = new Set((await listSkills(project.path)).map((s) => s.slug))
  const list: SlashCommandInfo[] = (await listSkills(project.path)).map((s) => ({
    name: s.slug,
    description: s.description,
    source: 'project'
  }))

  if (binary && agent === 'claude') {
    for (const c of await claudeCommands(binary, env, project.path)) {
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
  } else if (binary) {
    const forgeRoot = join(FORGE_PLUGIN_DIR, 'skills')
    const res = await withAppServer(binary, env, async (s) => {
      await s.request('skills/extraRoots/set', { extraRoots: [forgeRoot] }).catch(() => null)
      return s.request<{
        data: { skills: { name: string; description: string; path: string; enabled: boolean }[] }[]
      }>('skills/list', { cwds: [project.path] })
    }).catch(() => ({ data: [] }))
    for (const entry of res.data)
      for (const sk of entry.skills) {
        if (!sk.enabled || projectSkills.has(sk.name)) continue
        list.push({
          name: sk.name,
          description: sk.description,
          source: sk.path.startsWith(forgeRoot)
            ? 'forge'
            : sk.path.startsWith(project.path)
              ? 'project'
              : 'yours'
        })
      }
  }

  const result = sorted(list)
  cache.set(key, { at: Date.now(), list: result })
  return result
}

/** Claude Code's own commands that make sense from Forge's chat box. */
const BUILT_IN = new Set(['compact', 'review', 'init', 'security-review', 'context', 'cost'])
