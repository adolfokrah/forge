// A stand-in for `codex app-server`, for the conformance suite. It speaks the app-server
// JSON-RPC: threads (start, resume, fork), turns with streamed messages, command items,
// approval requests and interrupts. It answers like the standard's fake agent: USE_TOOL
// runs a command (asking first unless approvals are off or reviewed automatically),
// WAIT never ends until interrupted.

export const FAKE_CODEX = `
const readline = require('node:readline')
const send = (o) => process.stdout.write(JSON.stringify(o) + '\\n')
const notify = (method, params) => send({ method, params })
const threads = new Map()
const waiting = new Map()
let ids = 0
let asks = 1000
let interrupt = null
const thread = (p) => {
  const id = 'th-' + ++ids
  threads.set(id, p)
  return { thread: { id }, activePermissionProfile: p.config && p.config.default_permissions ? { id: p.config.default_permissions } : null }
}
const ask = (method, params) => new Promise((resolve) => { const id = ++asks; waiting.set(id, resolve); send({ id, method, params }) })
const say = (text) => notify('item/agentMessage/delta', { itemId: 'm' + ids, delta: text })
const runTurn = async (p) => {
  const text = (p.input || []).map((i) => i.text || '').join('')
  const settings = threads.get(p.threadId) || {}
  if (text.includes('WAIT')) {
    say('Working…')
    await new Promise((r) => (interrupt = r))
    return notify('turn/completed', { turn: { status: 'interrupted', error: null } })
  }
  if (text.includes('USE_TOOL')) {
    const item = { type: 'commandExecution', id: 'c1', command: 'echo hi', status: 'inProgress' }
    notify('item/started', { item })
    let ok = true
    if (settings.approvalPolicy !== 'never' && settings.approvalsReviewer === 'user') {
      const r = await ask('item/commandExecution/requestApproval', { command: 'echo hi' })
      ok = r && (r.decision === 'accept' || r.decision === 'acceptForSession')
    }
    notify('item/completed', { item: { ...item, status: ok ? 'completed' : 'declined', exitCode: ok ? 0 : null, aggregatedOutput: ok ? 'hi' : '' } })
  }
  say(text.startsWith('Plan first') ? '1. Do it.' : 'Done.')
  notify('turn/completed', { turn: { status: 'completed', error: null } })
}
const rl = readline.createInterface({ input: process.stdin })
rl.on('close', () => process.exit(0))
rl.on('line', (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m.id !== undefined && m.method === undefined) {
    const resolve = waiting.get(m.id)
    if (resolve) { waiting.delete(m.id); resolve(m.result) }
    return
  }
  if (m.id === undefined) return
  const reply = (result) => send({ id: m.id, result })
  const p = m.params || {}
  if (m.method === 'thread/start' || m.method === 'thread/fork') return reply(thread(p))
  if (m.method === 'thread/resume') {
    if (p.threadId === 'gone' || !threads.has(p.threadId)) return send({ id: m.id, error: { message: 'no such thread' } })
    return reply(thread(p))
  }
  if (m.method === 'turn/start') { reply({ turn: { id: 'tu-' + ++ids } }); return void runTurn(p) }
  if (m.method === 'turn/interrupt') { reply({}); if (interrupt) interrupt(); return }
  reply({})
})
`
