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

  it('uses a server’s own titles for its tools', () => {
    const servers = [{ name: 'forge-browser', titles: { make_image: 'Made a picture' } }]
    expect(mcpToolLabel('forge-browser_make_image', servers)).toBe('Made a picture')
    expect(mcpToolLabel('forge-browser_browser_click', servers)).toBe(
      'Use forge-browser: browser click'
    )
  })

  it('reads a command given as the title as “Run a command”, with the command below', () => {
    const update = {
      sessionUpdate: 'tool_call_update',
      toolCallId: 't',
      title: 'ls -la',
      kind: 'execute',
      rawInput: { command: 'ls -la' }
    }
    expect(stepFor(update)).toMatchObject({ label: 'Run a command', detail: 'ls -la' })
    expect(stepFor({ sessionUpdate: 'tool_call', toolCallId: 't', title: 'bash' })).toMatchObject({
      label: 'Run a command'
    })
  })
})
