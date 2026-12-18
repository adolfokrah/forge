import { createHash } from 'crypto'
import { mkdir, readFile, writeFile } from 'fs/promises'
import { homedir } from 'os'
import { join } from 'path'
import type { Turn } from '@forge/harness'

// OpenCode's settings for one Forge run, passed in its environment. Forge's
// instructions and skills go in; the project's own OpenCode config (opencode.json,
// .opencode/) stays out, since a repo someone clones must not widen what the AI may do
// or add tools; and the person's own MCP servers, plugins and Claude Code files stay
// out too, as for Claude and Codex. OpenCode asks before commands, web pages and MCP
// tools (see permissionRules), so Forge answers at the permission level the person picked
// (and follows a change mid-reply).

/** The MCP servers a person's own OpenCode config defines (`"mcp": { "<name>": … }`). */
export function configuredMcpServers(jsonc: string): string[] {
  // JSONC: drop whole-line comments and trailing commas, enough for a config's keys.
  const json = jsonc.replace(/^\s*\/\/.*$/gm, '').replace(/,(\s*[}\]])/g, '$1')
  try {
    const mcp = (JSON.parse(json) as { mcp?: Record<string, unknown> }).mcp
    return mcp && typeof mcp === 'object' ? Object.keys(mcp) : []
  } catch {
    return []
  }
}

/** The person's own OpenCode config, if they have one. */
async function userConfig(env: Record<string, string | undefined>): Promise<string> {
  const dir =
    env.OPENCODE_CONFIG_DIR || join(env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'opencode')
  for (const name of ['opencode.jsonc', 'opencode.json', 'config.json']) {
    const text = await readFile(join(dir, name), 'utf-8').catch(() => null)
    if (text !== null) return text
  }
  return ''
}

/**
 * OpenCode's name for an MCP tool Forge calls `mcp__<server>__<tool>`: `<server>_<tool>`,
 * with anything but letters, digits, `_` and `-` as `_`.
 */
export function opencodeToolName(forgeName: string): string | null {
  const m = forgeName.match(/^mcp__(.+?)__(.+)$/)
  return m ? `${m[1]}_${m[2]}`.replace(/[^\w-]/g, '_') : null
}

/**
 * What OpenCode asks about. Everything asks unless allowed here, MCP tools included:
 * looking at, searching and editing the project, the to-do list and skills never ask
 * (as with the other AIs), and neither do the MCP tools Forge marks safe. Commands, web
 * pages, folders outside the project and `.env` files ask. Forge answers each ask at the
 * person's permission level, so "Auto" and "Skip" never show a card.
 */
export function permissionRules(alwaysTools: string[]): Record<string, unknown> {
  return {
    '*': 'ask',
    read: { '*': 'allow', '*.env': 'ask', '*.env.*': 'ask', '*.env.example': 'allow' },
    edit: 'allow',
    glob: 'allow',
    grep: 'allow',
    list: 'allow',
    lsp: 'allow',
    todowrite: 'allow',
    skill: 'allow',
    task: 'allow',
    bash: 'ask',
    webfetch: 'ask',
    websearch: 'ask',
    external_directory: 'ask',
    doom_loop: 'ask',
    // Forge shows the AI's questions its own way; OpenCode's question tool stays off.
    question: 'deny',
    ...Object.fromEntries(
      alwaysTools.flatMap((t) => {
        const name = opencodeToolName(t)
        return name ? [[name, 'allow']] : []
      })
    )
  }
}

/** OpenCode's config for a run, as OPENCODE_CONFIG_CONTENT takes it. */
export function runConfig(opts: {
  instructionsFile: string
  skills: string[]
  userServers: string[]
  alwaysTools: string[]
}): Record<string, unknown> {
  return {
    $schema: 'https://opencode.ai/config.json',
    instructions: [opts.instructionsFile],
    skills: opts.skills,
    permission: permissionRules(opts.alwaysTools),
    mcp: Object.fromEntries(opts.userServers.map((name) => [name, { enabled: false }])),
    share: 'disabled',
    autoupdate: false
  }
}

/** The environment that gives an OpenCode run Forge's settings (and nothing from the repo). */
export async function opencodeEnv(
  turn: Turn,
  env: Record<string, string | undefined>,
  dataDir: string
): Promise<Record<string, string>> {
  // The instructions as a file OpenCode reads at start; one per text, so two projects
  // running at once never share one.
  await mkdir(dataDir, { recursive: true })
  const hash = createHash('sha256').update(turn.instructions).digest('hex').slice(0, 16)
  const instructionsFile = join(dataDir, `instructions-${hash}.md`)
  await writeFile(instructionsFile, turn.instructions)
  const config = runConfig({
    instructionsFile,
    skills: [...turn.tools.skillRoots, join(turn.forgePluginDir, 'skills')],
    userServers: configuredMcpServers(await userConfig(env)),
    alwaysTools: turn.tools.alwaysTools
  })
  return {
    OPENCODE_CONFIG_CONTENT: JSON.stringify(config),
    OPENCODE_DISABLE_PROJECT_CONFIG: '1',
    OPENCODE_DISABLE_AUTOUPDATE: '1',
    // No automatic compaction: it summarises a long conversation and carries on by itself
    // ("Continue if you have next steps"), so an old task comes back and its summary shows
    // as the reply. A conversation too long for the model fails instead, and Forge starts a
    // fresh one with its own recap of the chat.
    OPENCODE_DISABLE_AUTOCOMPACT: '1',
    OPENCODE_DISABLE_CLAUDE_CODE: '1',
    OPENCODE_PURE: '1'
  }
}
