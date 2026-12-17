import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync, statSync } from 'fs'
import { writeMcpConfig, writeRunFile } from './mcp-config'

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

  it('send no sign-in header to a server that needs none', () => {
    const f = writeMcpConfig([{ name: 'context7', url: 'https://mcp.context7.com/mcp', token: '' }])
    expect(JSON.parse(readFileSync(f.path, 'utf-8'))).toEqual({
      mcpServers: { context7: { type: 'http', url: 'https://mcp.context7.com/mcp' } }
    })
    f.remove()
  })
})

describe('a private run file', () => {
  it('holds the text for this user only and is gone after remove', () => {
    const f = writeRunFile('instructions.md', 'Be kind.\n')
    expect(f.path.endsWith('instructions.md')).toBe(true)
    expect(statSync(f.path).mode & 0o777).toBe(0o600)
    expect(readFileSync(f.path, 'utf-8')).toBe('Be kind.\n')
    f.remove()
    f.remove()
    expect(existsSync(f.path)).toBe(false)
  })

  it('load the preview’s tools up front, never behind a tool search', () => {
    const f = writeMcpConfig([
      { name: 'forge-browser', url: 'http://127.0.0.1:1/mcp', token: 't', alwaysLoad: true }
    ])
    expect(JSON.parse(readFileSync(f.path, 'utf-8')).mcpServers['forge-browser']).toMatchObject({
      alwaysLoad: true
    })
    f.remove()
  })
})
