// A stand-in for `claude -p --input-format stream-json --output-format stream-json`, for
// the conformance suite. It speaks Claude Code's stream: control requests for permissions
// and plans, partial text, tool use and a result line. It answers like the standard's
// fake agent: USE_TOOL runs Bash (asking first unless permissions are bypassed), WAIT
// never ends, and Plan first asks ExitPlanMode.

export const FAKE_CLAUDE = `
const readline = require('node:readline')
const args = process.argv.slice(2)
let mode = args[args.indexOf('--permission-mode') + 1] || 'default'
const send = (o) => process.stdout.write(JSON.stringify(o) + '\\n')
const waiting = new Map()
let asks = 0
const ask = (tool_name, input) => new Promise((resolve) => {
  const request_id = 'fake-' + ++asks
  waiting.set(request_id, resolve)
  send({ type: 'control_request', request_id, request: { subtype: 'can_use_tool', tool_name, input } })
})
const say = (text) => send({ type: 'stream_event', event: { type: 'content_block_delta', delta: { type: 'text_delta', text } } })
const finish = () => { say('Done.'); send({ type: 'result', subtype: 'success', is_error: false, result: 'Done.' }) }
const rl = readline.createInterface({ input: process.stdin })
rl.on('close', () => process.exit(0))
rl.on('line', async (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m.type === 'control_response') {
    const r = m.response || {}
    const resolve = waiting.get(r.request_id)
    if (resolve) { waiting.delete(r.request_id); resolve(r.response || {}) }
    return
  }
  if (m.type === 'control_request') {
    if (m.request && m.request.subtype === 'set_permission_mode') mode = m.request.mode
    send({ type: 'control_response', response: { subtype: 'success', request_id: m.request_id } })
    return
  }
  if (m.type !== 'user') return
  const text = String(m.message && m.message.content || '')
  send({ type: 'system', subtype: 'init', session_id: 'fake-claude-session' })
  if (mode === 'plan') {
    const answer = await ask('ExitPlanMode', { plan: '1. Do it.' })
    if (answer.behavior !== 'allow') return send({ type: 'result', subtype: 'success', is_error: false, result: '' })
  }
  if (text.includes('WAIT')) return say('Working…')
  if (text.includes('SLOW_TOOL')) await new Promise((r) => setTimeout(r, 1000))
  if (text.includes('USE_TOOL') || text.includes('SLOW_TOOL')) {
    send({ type: 'assistant', message: { content: [{ type: 'tool_use', id: 't1', name: 'Bash', input: { command: 'echo hi' } }] } })
    const allowed = mode === 'bypassPermissions' || (await ask('Bash', { command: 'echo hi' })).behavior === 'allow'
    send({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: 't1', is_error: !allowed, content: allowed ? 'hi' : 'denied' }] } })
  }
  finish()
})
`
