import { mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { configuredMcpServers, isolationArgs } from './isolation'

const TOML = `
[plugins."browser@openai-bundled"]
enabled = true

[mcp_servers.node_repl]
command = "/Applications/ChatGPT.app/node_repl"

[mcp_servers.node_repl.env]
X = "1"

[mcp_servers."my.server"]
url = "https://example.com/mcp"
`

describe('Codex runs with Forge’s tools only', () => {
  it('finds the MCP servers a config defines, not their sub-tables', () => {
    expect(configuredMcpServers(TOML)).toEqual(['node_repl', 'my.server'])
  })

  it('turns off the person’s plugins, apps, computer use and each of their servers', async () => {
    const home = await mkdtemp(join(tmpdir(), 'codex-home-'))
    await writeFile(join(home, 'config.toml'), TOML)
    const args = await isolationArgs({ CODEX_HOME: home })
    expect(args).toEqual([
      '-c',
      'features.plugins=false',
      '-c',
      'features.apps=false',
      '-c',
      'features.computer_use=false',
      '-c',
      'mcp_servers.node_repl.enabled=false',
      '-c',
      'mcp_servers."my.server".enabled=false'
    ])
  })

  it('still runs without a config', async () => {
    const args = await isolationArgs({ CODEX_HOME: join(tmpdir(), 'no-such-codex-home') })
    expect(args).toHaveLength(6)
  })
})
