import { describe, expect, it } from 'vitest'
import { mcpToolLabel, stepFor } from './updates'

describe('MCP tools in plain words', () => {
  it('names a server’s tool for steps and cards', () => {
    expect(mcpToolLabel('shop_list_orders', ['shop'])).toBe('Use shop: list orders')
    expect(mcpToolLabel('forge-browser_look', ['forge-browser'])).toBe('Use forge-browser: look')
    expect(mcpToolLabel('bash', ['shop'])).toBeNull()
    expect(stepFor({ sessionUpdate: 'tool_call', toolCallId: 't', title: 'skill' })).toMatchObject({
      label: 'Followed a skill'
    })
    expect(
      stepFor({ sessionUpdate: 'tool_call', toolCallId: 't', title: 'shop_click' }, ['shop'])
    ).toMatchObject({
      label: 'Use shop: click'
    })
  })
})
