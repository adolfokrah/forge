import { readFile } from 'fs/promises'
import { homedir } from 'os'
import { join } from 'path'

// Forge's Codex runs get Forge's tools only, as Claude's do (--strict-mcp-config). The
// person's own Codex config can add MCP servers, plugins, ChatGPT apps and computer use
// for the Codex desktop app; inside Forge they can't start (its sandbox, no desktop app)
// and every call the AI makes to them fails ("Used js" with a red ✕).

/** The MCP servers a Codex config.toml defines (`[mcp_servers.<name>]`). */
export function configuredMcpServers(toml: string): string[] {
  const names = new Set<string>()
  for (const [, quoted, bare] of toml.matchAll(
    /^\s*\[mcp_servers\.(?:"([^"]+)"|([A-Za-z0-9_-]+))\]\s*$/gm
  ))
    names.add(quoted ?? bare)
  return [...names]
}

/** A config key part, quoted when it isn't a bare TOML key. */
const key = (name: string): string => (/^[A-Za-z0-9_-]+$/.test(name) ? name : JSON.stringify(name))

/**
 * `codex app-server` arguments that leave out the person's own MCP servers, plugins,
 * ChatGPT apps and computer use. Forge's servers come with each thread and stay on.
 */
export async function isolationArgs(env: NodeJS.ProcessEnv): Promise<string[]> {
  const home = env.CODEX_HOME || join(homedir(), '.codex')
  const toml = await readFile(join(home, 'config.toml'), 'utf-8').catch(() => '')
  return [
    '-c',
    'features.plugins=false',
    '-c',
    'features.apps=false',
    '-c',
    'features.computer_use=false',
    ...configuredMcpServers(toml).flatMap((name) => [
      '-c',
      `mcp_servers.${key(name)}.enabled=false`
    ])
  ]
}
