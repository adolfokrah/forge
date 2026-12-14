import type { RunConnectors } from '../../connectors/run-config'

/** The HTTP MCP servers Antigravity's ACP session gets (connectors and Forge's browser). */
export function mcpServersFor(
  servers: RunConnectors['mcp']
): { type: 'http'; name: string; url: string; headers: { name: string; value: string }[] }[] {
  return servers.map((server) => ({
    type: 'http',
    name: server.name,
    url: server.url,
    headers: server.token
      ? [
          {
            name: server.header ?? 'Authorization',
            value: server.header ? server.token : `Bearer ${server.token}`
          }
        ]
      : []
  }))
}
