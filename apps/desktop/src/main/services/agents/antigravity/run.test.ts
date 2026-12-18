import type { HarnessEvent } from '@forge/harness'
import { mkdtemp, readFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import type { PromptAnswer } from '@shared/models'
import type { AskUser } from '../ask-user'
import { runAntigravity } from './run'

// A stand-in for `agy acp`: answers the handshake, opens a session with a model
// list, streams a line of text for each prompt and ends the turn. It logs every
// prompt for the assertions.
const FAKE_AGENT = `
const fs = require('node:fs')
const readline = require('node:readline')
const log = process.env.AGY_TEST_LOG
const rl = readline.createInterface({ input: process.stdin })
const send = (m) => process.stdout.write(JSON.stringify(m) + '\\n')
rl.on('line', (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m.method === 'initialize') send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: 1, agentInfo: { name: 'antigravity', version: '0' }, authMethods: [] } })
  else if (m.method === 'session/new') send({ jsonrpc: '2.0', id: m.id, result: { sessionId: 's1', configOptions: [{ id: 'model', name: 'Model', category: 'model', currentValue: 'gemini-4-hydrogen', options: [{ value: 'gemini-4-hydrogen', name: 'Gemini 4' }] }, { id: 'thought_level', name: 'Thinking', category: 'thought', currentValue: 'medium', options: [{ value: 'low', name: 'Low' }, { value: 'high', name: 'High' }] }] } })
  else if (m.method === 'session/set_config_option') { if (log) fs.appendFileSync(log, JSON.stringify(m.params) + '\\n'); send({ jsonrpc: '2.0', id: m.id, result: {} }) }
  else if (m.method === 'session/prompt') {
    if (log) fs.appendFileSync(log, JSON.stringify({ prompt: m.params.prompt }) + '\\n')
    send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: 's1', update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: 'Hello' } } } })
    send({ jsonrpc: '2.0', id: m.id, result: { stopReason: 'end_turn' } })
  }
})
`

const planning = (answers: PromptAnswer[], asked: unknown[]): AskUser => {
  return (prompt) => {
    asked.push(prompt)
    const answer =
      prompt.kind === 'plan'
        ? answers.shift()!
        : ({ kind: 'permission', decision: 'allow' } as PromptAnswer)
    return { id: 'ask-1', answer: Promise.resolve(answer) }
  }
}

const logged = async (log: string): Promise<Record<string, unknown>[]> =>
  (await readFile(log, 'utf-8'))
    .trim()
    .split('\n')
    .map((l) => JSON.parse(l))

const prompts = async (log: string): Promise<string[]> =>
  (await logged(log)).filter((l) => l.prompt).map((l) => (l.prompt as { text: string }[])[0].text)

describe('the Antigravity runner', () => {
  it('splits a combined model id into the model and thinking level', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-agy-run-'))
    const log = join(dir, 'run.log')
    const events: HarnessEvent[] = []
    const run = runAntigravity({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, AGY_TEST_LOG: log },
      cwd: dir,
      prompt: 'Build the page',
      model: 'gemini-4-hydrogen-high',
      permissions: 'skip',
      ask: planning([], []),
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true, message: null })
    const lines = await logged(log)
    expect(lines).toContainEqual({ sessionId: 's1', configId: 'model', value: 'gemini-4-hydrogen' })
    expect(lines).toContainEqual({ sessionId: 's1', configId: 'thought_level', value: 'high' })
  }, 20_000)

  it('plan first: shows the plan, waits for approval, then builds', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-agy-plan-'))
    const log = join(dir, 'plan.log')
    const events: HarnessEvent[] = []
    const asked: unknown[] = []
    const run = runAntigravity({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, AGY_TEST_LOG: log },
      cwd: dir,
      prompt: 'Build the page',
      planFirst: true,
      permissions: 'skip',
      ask: planning([{ kind: 'plan', approve: true }], asked),
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(asked).toEqual([{ kind: 'plan', plan: 'Hello' }])
    const sent = await prompts(log)
    expect(sent).toHaveLength(2)
    expect(sent[0]).toContain('Plan first')
    expect(sent[1]).toContain('The plan is approved')
    expect(events.filter((e) => e.type === 'done')).toEqual([
      { type: 'done', ok: true, message: null }
    ])
  }, 20_000)

  it('plan first: revises on feedback, and stops without building when declined', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-agy-plan-'))
    const log = join(dir, 'plan.log')
    const events: HarnessEvent[] = []
    const asked: unknown[] = []
    const run = runAntigravity({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, AGY_TEST_LOG: log },
      cwd: dir,
      prompt: 'Build the page',
      planFirst: true,
      permissions: 'skip',
      ask: planning(
        [
          { kind: 'plan', approve: false, feedback: 'Make it two pages' },
          { kind: 'plan', approve: false }
        ],
        asked
      ),
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(asked).toHaveLength(2)
    const sent = await prompts(log)
    expect(sent).toHaveLength(2)
    expect(sent[1]).toContain('Change the plan: Make it two pages')
    expect(events.filter((e) => e.type === 'done')).toEqual([
      { type: 'done', ok: true, message: null }
    ])
  }, 20_000)
})
