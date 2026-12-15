import type { CustomMcpInput } from '@shared/models'

/** How Forge signs in to a custom MCP server, as the Add MCP server dialog offers it. */
export const MCP_AUTH: { value: CustomMcpInput['auth']; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'bearer', label: 'Bearer token' },
  { value: 'api_key', label: 'API key' },
  { value: 'none', label: 'None' }
]
