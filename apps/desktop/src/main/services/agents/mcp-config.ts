import { mkdtempSync, rmSync, writeFileSync } from 'fs'
import { readdir, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'

// Private files for one Claude run, read once when it starts and removed straight
// after. The connector and preview tool keys go here so they never reach the AI's
// environment (commands the AI runs, and project scripts those run, inherit that). The
// instructions and settings go here too: on Windows a command line is capped at about
// 32,000 characters, and a project with many connectors and skills blows past it
// (`spawn ENAMETOOLONG`).

const PREFIX = 'forge-mcp-'

export interface McpServer {
  name: string
  url: string
  token: string
  /** The header the key goes in (a custom server's API key); otherwise Bearer. */
  header?: string
  /** Its tools are never deferred behind Claude Code's tool search. */
  alwaysLoad?: boolean
}

export interface McpConfigFile {
  path: string
  remove: () => void
}

/** One private file for a run: readable by this user only, gone after `remove()`. */
export function writeRunFile(name: string, contents: string): McpConfigFile {
  const dir = mkdtempSync(join(tmpdir(), PREFIX))
  const path = join(dir, name)
  writeFileSync(path, contents, { mode: 0o600, flag: 'wx' })
  let removed = false
  return {
    path,
    remove: () => {
      if (removed) return
      removed = true
      rmSync(dir, { recursive: true, force: true })
    }
  }
}

export function writeMcpConfig(servers: McpServer[]): McpConfigFile {
  const config = {
    mcpServers: Object.fromEntries(
      servers.map((s) => [
        s.name,
        {
          type: 'http',
          url: s.url,
          ...(s.alwaysLoad ? { alwaysLoad: true } : {}),
          // A server that needs no sign-in (Context7 without a key) gets no header.
          ...(s.token
            ? {
                headers: { [s.header ?? 'Authorization']: s.header ? s.token : `Bearer ${s.token}` }
              }
            : {})
        }
      ])
    )
  }
  return writeRunFile('mcp.json', JSON.stringify(config))
}

/** Removes files left by runs that didn't finish (Forge quit or crashed). */
export async function cleanupMcpConfigs(): Promise<void> {
  for (const name of await readdir(tmpdir()).catch(() => [] as string[]))
    if (name.startsWith(PREFIX))
      await rm(join(tmpdir(), name), { recursive: true, force: true }).catch(() => null)
}
