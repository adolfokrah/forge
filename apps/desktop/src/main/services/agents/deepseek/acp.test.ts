import { mkdtemp } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { DeepSeekAcp, type AcpUpdate } from './acp'

// A stand-in for `dsh --profile acp`: answers the handshake, streams one update,
// asks for permission before a tool, then ends the turn the way the real agent does.
const FAKE_AGENT = `
const readline = require('node:readline')
const rl = readline.createInterface({ input: process.stdin })
const send = (m) => process.stdout.write(JSON.stringify(m) + '\\n')
let promptId = null
rl.on('line', (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m.method === 'initialize') {
    send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: 1, agentInfo: { name: 'fake-acp', version: '0' }, authMethods: [] } })
  } else if (m.method === 'session/new') {
    send({ jsonrpc: '2.0', id: m.id, result: { sessionId: 's1', configOptions: [{ id: 'model', name: 'Model', category: 'model', type: 'select', currentValue: 'a', options: [] }] } })
  } else if (m.method === 'session/resume') {
    send({ jsonrpc: '2.0', id: m.id, result: { configOptions: [{ id: 'model', name: 'Model', category: 'model', type: 'select', currentValue: 'a', options: [] }] } })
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

describe('the DeepSeek ACP client', () => {
  it('handshakes, opens a session, streams updates and bridges a permission request', async () => {
    const updates: AcpUpdate[] = []
    const asked: string[] = []
    const acp = DeepSeekAcp.start(process.execPath, ['-e', FAKE_AGENT], process.env, {
      onUpdate: (u) => updates.push(u),
      onPermission: async (request) => {
        asked.push(request.toolCall.title ?? '')
        return request.options.find((o) => o.kind === 'allow_once')?.optionId ?? null
      }
    })
    try {
      const init = await acp.initialize()
      expect(init.agentInfo.name).toBe('fake-acp')

      const session = await acp.newSession('/tmp')
      expect(session.sessionId).toBe('s1')
      expect(session.configOptions?.[0].id).toBe('model')

      const result = await acp.prompt(session.sessionId, 'hello')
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
})

// Opt-in against a real DeepSeek Harness: DSH_ACP_BIN=/path/to/dsh pnpm test.
const liveBin = process.env.DSH_ACP_BIN
describe.skipIf(!liveBin)('the DeepSeek ACP client, live', () => {
  it('handshakes and opens a session on a real harness', async () => {
    const home = await mkdtemp(join(tmpdir(), 'forge-dsh-'))
    const acp = DeepSeekAcp.start(liveBin!, ['--profile', 'acp'], {
      ...process.env,
      DSH_HOME: home
    })
    try {
      const init = await acp.initialize()
      expect(init.agentInfo.name).toBe('deepseek-harness-acp')
      const session = await acp.newSession(tmpdir())
      expect(session.sessionId).toBeTruthy()
      expect(session.configOptions?.some((o) => o.id === 'model')).toBe(true)
    } finally {
      acp.stop()
    }
  }, 180_000)
})

describe('resuming a DeepSeek session', () => {
  it('keeps the id, which the resume result itself does not carry', async () => {
    const acp = DeepSeekAcp.start(process.execPath, ['-e', FAKE_AGENT], process.env, {})
    try {
      await acp.initialize()
      const session = await acp.resumeSession('s1', '/tmp')
      expect(session.sessionId).toBe('s1')
      expect(session.configOptions?.[0].id).toBe('model')
    } finally {
      acp.stop()
    }
  })
})
