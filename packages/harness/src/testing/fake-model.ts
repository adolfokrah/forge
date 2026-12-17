// A stand-in model for SDK harness tests. It answers by what the last message says,
// like the fake ACP agent: USE_TOOL runs `echo hi`, WAIT never ends, anything else
// (and every tool result) gets "Done.".

import type { SdkChunk, SdkRequest, SdkStream } from '../kits/sdk/types'

export const fakeModel: SdkStream = async function* (req: SdkRequest): AsyncIterable<SdkChunk> {
  const last = req.messages.at(-1)
  const text = (last?.content ?? []).map((c) => (c.type === 'text' ? c.text : '')).join('')
  const answered = (last?.content ?? []).some((c) => c.type === 'tool-result')
  if (!answered && text.includes('WAIT')) {
    yield { type: 'text', delta: 'Working…' }
    await new Promise((_, reject) =>
      req.signal.addEventListener('abort', () => reject(new Error('aborted')), { once: true })
    )
  }
  if (!answered && text.includes('SLOW_TOOL')) await new Promise((r) => setTimeout(r, 1000))
  if (!answered && (text.includes('USE_TOOL') || text.includes('SLOW_TOOL'))) {
    yield { type: 'tool-call', id: 't1', name: 'run_command', input: { command: 'echo hi' } }
    yield { type: 'end', reason: 'tool' }
    return
  }
  yield { type: 'text', delta: 'Done.' }
  yield { type: 'end', reason: 'stop' }
}
