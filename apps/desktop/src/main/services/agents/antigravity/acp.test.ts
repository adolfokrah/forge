import { describe, expect, it } from 'vitest'
import { AntigravityAcp, type AcpUpdate } from './acp'

// A stand-in for `agy acp`: handshakes, records the system-prompt append, streams
// one update, asks for permission before a tool, then ends the turn.
const FAKE_AGENT = `
const readline = require('node:readline')
const rl = readline.createInterface({ input: process.stdin })
const send = (m) => process.stdout.write(JSON.stringify(m) + '\\n')
let promptId = null
let seenMeta = null
rl.on('line', (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m.method === 'initialize') {
    send({ jsonrpc: '2.0', id: m.id, result: {
      protocolVersion: 1,
      agentInfo: { name: 'Antigravity ACP Server', version: 'test' },
      authMethods: [{ id: 'oauth-personal', name: 'Continue with Google' }],
      agentCapabilities: { _meta: { antigravity: { systemPrompt: { append: true } } } }
    } })
  } else if (m.method === 'session/new') {
    seenMeta = m.params?._meta ?? null
    send({ jsonrpc: '2.0', id: m.id, result: {
      sessionId: 's1',
      instructions: seenMeta,
      models: { availableModels: [{ modelId: 'gemini-4-hydrogen-high', name: 'Gemini 4 Hydrogen (High)' }], currentModelId: 'gemini-4-hydrogen-high' },
      modes: { currentModeId: 'default', availableModes: [{ id: 'default', name: 'Default' }] },
      configOptions: [
        { id: 'model', name: 'Model', category: 'model', type: 'select', currentValue: 'gemini-4-hydrogen', options: [{ value: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen' }] },
        { id: 'thought_level', name: 'Thinking Level', category: 'thought_level', type: 'select', currentValue: 'high', options: [{ value: 'low', name: 'Low' }, { value: 'high', name: 'High' }] }
      ]
    } })
  } else if (m.method === 'session/resume') {
    send({ jsonrpc: '2.0', id: m.id, result: { configOptions: [] } })
  } else if (m.method === 'session/set_config_option') {
    send({ jsonrpc: '2.0', id: m.id, result: { configOptions: [{ id: m.params.configId, name: m.params.configId, category: m.params.configId, type: 'select', currentValue: m.params.value, options: [] }] } })
  } else if (m.method === 'session/prompt') {
    promptId = m.id
    send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: 's1', update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: 'Working' } } } })
    send({ jsonrpc: '2.0', id: 100, method: 'session/request_permission', params: { sessionId: 's1', toolCall: { toolCallId: 't1', title: 'Run tests' }, options: [{ optionId: 'allow', name: 'Allow', kind: 'allow_once' }, { optionId: 'reject', name: 'Reject', kind: 'reject_once' }] } })
  } else if (m.id === 100 && m.result) {
    send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: 's1', update: { sessionUpdate: 'tool_call_update', toolCallId: 't1', status: 'completed', permission: m.result.outcome.optionId } } })
    send({ jsonrpc: '2.0', id: promptId, result: { stopReason: 'end_turn' } })
  }
})
`

describe('the Antigravity ACP client', () => {
  it('handshakes, appends instructions, streams and bridges a permission request', async () => {
    const updates: AcpUpdate[] = []
    const asked: string[] = []
    const acp = AntigravityAcp.start(process.execPath, ['-e', FAKE_AGENT], process.env, {
      onUpdate: (u) => updates.push(u),
      onPermission: async (request) => {
        asked.push(request.toolCall.title ?? '')
        return request.options.find((o) => o.kind === 'allow_once')?.optionId ?? null
      }
    })
    try {
      const init = await acp.initialize()
      expect(init.agentInfo.name).toBe('Antigravity ACP Server')
      expect(init.authMethods?.[0].id).toBe('oauth-personal')

      const session = await acp.newSession('/tmp', [], 'Forge rules')
      expect(session.sessionId).toBe('s1')
      expect(session.models?.currentModelId).toBe('gemini-4-hydrogen-high')
      expect(session.modes?.currentModeId).toBe('default')
      expect(session.configOptions?.find((o) => o.id === 'model')?.options[0].value).toBe(
        'gemini-4-hydrogen'
      )

      const changed = await acp.setConfigOption('s1', 'thought_level', 'high')
      expect(changed?.[0].currentValue).toBe('high')
      expect((session as unknown as { instructions: unknown }).instructions).toEqual({
        antigravity: { systemPrompt: { append: 'Forge rules' } }
      })

      const result = await acp.prompt('s1', 'hello')
      expect(result.stopReason).toBe('end_turn')
      expect(asked).toEqual(['Run tests'])
      expect(updates.map((u) => u.sessionUpdate)).toEqual([
        'agent_message_chunk',
        'tool_call_update'
      ])
      expect(updates[1].permission).toBe('allow')
    } finally {
      acp.stop()
    }
  }, 15_000)

  it('keeps the id on resume', async () => {
    const acp = AntigravityAcp.start(process.execPath, ['-e', FAKE_AGENT], process.env, {})
    try {
      await acp.initialize()
      const session = await acp.resumeSession('s1', '/tmp')
      expect(session.sessionId).toBe('s1')
    } finally {
      acp.stop()
    }
  })
})
