import { mkdtempSync, rmSync, writeFileSync } from 'fs'
import { readdir, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'

// Connector and preview tool keys for one Claude run. They go in a private file that
// only Claude reads when it starts (it's removed straight after), never in the AI's
// environment: commands the AI runs, and project scripts those run, inherit that.

const PREFIX = 'forge-mcp-'

export interface McpServer {
  name: string
  url: string
  token: string
  /** The header the key goes in (a custom server's API key); otherwise Bearer. */
  header?: string
}

export interface McpConfigFile {
  path: string
  remove: () => void
}

export function writeMcpConfig(servers: McpServer[]): McpConfigFile {
  const dir = mkdtempSync(join(tmpdir(), PREFIX))
  const path = join(dir, 'mcp.json')
  const config = {
    mcpServers: Object.fromEntries(
      servers.map((s) => [
        s.name,
        {
          type: 'http',
          url: s.url,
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
  writeFileSync(path, JSON.stringify(config), { mode: 0o600, flag: 'wx' })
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

/** Removes files left by runs that didn't finish (Forge quit or crashed). */
export async function cleanupMcpConfigs(): Promise<void> {
  for (const name of await readdir(tmpdir()).catch(() => [] as string[]))
    if (name.startsWith(PREFIX))
      await rm(join(tmpdir(), name), { recursive: true, force: true }).catch(() => null)
}
