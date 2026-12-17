// Forge's MCP servers (connectors and its browser) as an ACP session takes them.

import type { McpServer } from '../../contract/turn'

/** The HTTP MCP servers an ACP session gets (ACP wants `type` and a headers list). */
export function mcpServersFor(
  servers: McpServer[]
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
