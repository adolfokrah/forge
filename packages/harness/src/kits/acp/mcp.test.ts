import { describe, expect, it } from 'vitest'
import { mcpServersFor } from './mcp'

describe('MCP servers for Antigravity', () => {
  it('passes the browser and connector servers, with their auth headers', () => {
    expect(
      mcpServersFor([
        { name: 'forge-browser', url: 'http://127.0.0.1:9', token: 'browser', envVar: 'X' },
        {
          name: 'stripe',
          url: 'https://mcp.stripe.com',
          token: 'secret',
          envVar: 'Y',
          header: 'X-Key'
        }
      ])
    ).toEqual([
      {
        type: 'http',
        name: 'forge-browser',
        url: 'http://127.0.0.1:9',
        headers: [{ name: 'Authorization', value: 'Bearer browser' }]
      },
      {
        type: 'http',
        name: 'stripe',
        url: 'https://mcp.stripe.com',
        headers: [{ name: 'X-Key', value: 'secret' }]
      }
    ])
  })
})
