import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, statSync } from 'fs'
import { writeMcpConfig } from './mcp-config'

describe('connector keys for a Claude run', () => {
  it('go in a private file that is removed afterwards', () => {
    const f = writeMcpConfig([{ name: 'neon', url: 'https://mcp.neon.tech/mcp', token: 'napi_x' }])
    expect(statSync(f.path).mode & 0o777).toBe(0o600)
    expect(JSON.parse(readFileSync(f.path, 'utf-8'))).toEqual({
      mcpServers: {
        neon: {
          type: 'http',
          url: 'https://mcp.neon.tech/mcp',
          headers: { Authorization: 'Bearer napi_x' }
        }
      }
    })
    f.remove()
    expect(existsSync(f.path)).toBe(false)
  })
})
