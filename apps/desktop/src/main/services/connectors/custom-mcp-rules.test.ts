import { describe, expect, it } from 'vitest'
import { authHeaders, customMcpId, urlProblem } from './custom-mcp-rules'

describe('custom MCP servers', () => {
  it('takes https anywhere and http only on this Mac', () => {
    expect(urlProblem('https://mcp.linear.app/mcp')).toBeNull()
    expect(urlProblem('http://localhost:3000/mcp')).toBeNull()
    expect(urlProblem('http://example.com/mcp')).toMatch(/https/)
    expect(urlProblem('not a url')).toMatch(/full address/)
  })

  it('names the server from what the person called it', () => {
    expect(customMcpId('My Linear!', 'ab12')).toBe('custom-my-linear-ab12')
    expect(customMcpId('***', 'ab12')).toBe('custom-mcp-ab12')
  })

  it('sends the key the way the server wants it', () => {
    expect(authHeaders('bearer', null, 't')).toEqual({ Authorization: 'Bearer t' })
    expect(authHeaders('oauth', null, 't')).toEqual({ Authorization: 'Bearer t' })
    expect(authHeaders('api_key', 'X-API-Key', 'k')).toEqual({ 'X-API-Key': 'k' })
    expect(authHeaders('none', null, 't')).toEqual({})
    expect(authHeaders('bearer', null, null)).toEqual({})
  })
})
