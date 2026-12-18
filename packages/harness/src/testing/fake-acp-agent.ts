// A stand-in ACP agent for tests, run with `node -e FAKE_ACP_AGENT`. It answers the
// handshake, opens and resumes sessions, and answers each message by what it says:
//   USE_TOOL  runs a tool, asking permission first
//   WAIT      never ends the turn (to test stopping)
//   SLOW_TOOL like USE_TOOL, after a second (to change permissions meanwhile)
//   MAKE_IMAGE answers with a picture in the reply itself (an image model)
// Any session id but "gone" resumes. session/cancel ends a waiting turn as cancelled.
// Every request is logged to FAKE_ACP_LOG, if set.

export const FAKE_ACP_AGENT = `
const fs = require('node:fs')
const readline = require('node:readline')
const log = process.env.FAKE_ACP_LOG
const send = (m) => process.stdout.write(JSON.stringify(m) + '\\n')
const update = (sessionId, u) => send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId, update: u } })
const waiting = new Map()
let asks = 1000
let sessions = 0
let waitingTurn = null
const session = (id) => ({ sessionId: id, configOptions: [{ id: 'model', name: 'Model', category: 'model', currentValue: 'fake-model', options: [{ value: 'fake-model', name: 'Fake' }] }] })
readline.createInterface({ input: process.stdin }).on('line', (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (log && m.method) fs.appendFileSync(log, JSON.stringify({ method: m.method, params: m.params }) + '\\n')
  // Stop: the waiting turn ends as cancelled, as a real agent's does.
  if (m.method === 'session/cancel') { if (waitingTurn !== null) send({ jsonrpc: '2.0', id: waitingTurn, result: { stopReason: 'cancelled' } }); waitingTurn = null; return }
  if (m.method === undefined && waiting.has(m.id)) return waiting.get(m.id)(m.result)
  const reply = (result) => send({ jsonrpc: '2.0', id: m.id, result })
  if (m.method === 'initialize') reply({ protocolVersion: 1, agentInfo: { name: 'fake', version: '0' }, agentCapabilities: { promptCapabilities: { image: true } }, authMethods: [] })
  else if (m.method === 'session/new') reply(session('fake-' + ++sessions))
  else if (m.method === 'session/resume') {
    if (m.params.sessionId === 'gone') send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'unknown session' } })
    else reply({})
  }
  else if (m.method === 'session/set_config_option' || m.method === 'session/close') reply({})
  else if (m.method === 'session/prompt') {
    const sid = m.params.sessionId
    const text = m.params.prompt.map((b) => b.text || '').join('')
    if (text.includes('WAIT')) { waitingTurn = m.id; return update(sid, { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: 'Working…' } }) }
    const finish = () => {
      update(sid, { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: 'Done.' } })
      reply({ stopReason: 'end_turn' })
    }
    if (text.includes('MAKE_IMAGE')) { update(sid, { sessionUpdate: 'agent_message_chunk', content: { type: 'image', mimeType: 'image/png', data: 'iVBORw0KGgo=' } }); return finish() }
    if (!text.includes('USE_TOOL') && !text.includes('SLOW_TOOL')) return finish()
    const delay = text.includes('SLOW_TOOL') ? 1000 : 0
    setTimeout(() => {
    update(sid, { sessionUpdate: 'plan', entries: [{ content: 'Change the file', status: 'in_progress' }] })
    update(sid, { sessionUpdate: 'tool_call', toolCallId: 't1', title: 'Change index.html', kind: 'edit', status: 'pending', locations: [{ path: 'index.html' }] })
    const id = ++asks
    waiting.set(id, (result) => {
      const ok = result && result.outcome && result.outcome.outcome === 'selected' && !String(result.outcome.optionId).startsWith('reject')
      update(sid, { sessionUpdate: 'tool_call_update', toolCallId: 't1', status: ok ? 'completed' : 'failed' })
      finish()
    })
    send({ jsonrpc: '2.0', id, method: 'session/request_permission', params: { sessionId: sid, toolCall: { toolCallId: 't1', title: 'Change index.html', kind: 'edit' }, options: [{ optionId: 'allow', name: 'Allow', kind: 'allow_once' }, { optionId: 'always', name: 'Always', kind: 'allow_always' }, { optionId: 'reject', name: 'No', kind: 'reject_once' }] } })
    }, delay)
  }
  else if (m.id !== undefined) send({ jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'not found' } })
})
`
