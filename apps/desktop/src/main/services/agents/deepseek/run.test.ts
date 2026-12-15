import { mkdtemp, readFile, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import type { AgentEvent, PromptAnswer } from '@shared/models'
import type { AskUser } from '../ask-user'
import { runDeepSeek } from './run'

// A stand-in for `dsh --profile acp`: streams a tool call, a plan and a permission
// request, then ends the turn. It logs what the runner sent for the assertions.
const FAKE_AGENT = `
const fs = require('node:fs')
const readline = require('node:readline')
const log = process.env.DEEPSEEK_TEST_LOG
const rl = readline.createInterface({ input: process.stdin })
const send = (m) => process.stdout.write(JSON.stringify(m) + '\\n')
let promptId = null
let resumed = false
let newCount = 0
let prompts = 0
rl.on('line', (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m.method === 'initialize') send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: 1, agentInfo: { name: 'deepseek-harness-acp', version: '0' }, authMethods: [] } })
  else if (m.method === 'session/new') {
    if (log) fs.appendFileSync(log, JSON.stringify({ newSession: m.params }) + '\\n')
    if (process.env.FAKE_REJECT_MCP && (m.params.mcpServers ?? []).length) {
      send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'Invalid params' } })
    } else {
      newCount++
      send({ jsonrpc: '2.0', id: m.id, result: { sessionId: 's' + newCount, configOptions: [{ id: 'model', name: 'Model', category: 'model', type: 'select', currentValue: 'a', options: [{ group: 'deepseek-account', name: 'DeepSeek Account', options: [{ value: '["deepseek-account","deepseek-flash"]', name: 'deepseek-flash' }, { value: '["deepseek-account","deepseek-v4-pro"]', name: 'deepseek-v4-pro' }] }] }] } })
    }
  }
  else if (m.method === 'session/resume') { resumed = true; send({ jsonrpc: '2.0', id: m.id, result: { sessionId: m.params.sessionId } }) }
  else if (m.method === 'session/set_config_option') { if (log) fs.appendFileSync(log, JSON.stringify(m.params) + '\\n'); send({ jsonrpc: '2.0', id: m.id, result: {} }) }
  else if (m.method === 'session/close') send({ jsonrpc: '2.0', id: m.id, result: {} })
  else if (m.method === 'session/prompt') {
    if (log) fs.appendFileSync(log, JSON.stringify({ prompt: m.params.prompt }) + '\\n')
    if (process.env.FAKE_FAIL_RESUMED_PROMPT && resumed && ++prompts === 1) {
      send({ jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'Invalid params', data: { details: 'unknown session: ' + m.params.sessionId } } })
      return
    }
    promptId = m.id
    send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: 's1', update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: 'Hello' } } } })
    send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: 's1', update: { sessionUpdate: 'agent_thought_chunk', content: { type: 'text', text: 'Thinking' } } } })
    send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: 's1', update: { sessionUpdate: 'tool_call', toolCallId: 't1', title: 'Edit index.html', kind: 'edit', status: 'in_progress', locations: [{ path: 'index.html' }] } } })
    send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: 's1', update: { sessionUpdate: 'tool_call_update', toolCallId: 't1', status: 'completed', content: [{ type: 'content', content: { type: 'text', text: 'done' } }] } } })
    send({ jsonrpc: '2.0', method: 'session/update', params: { sessionId: 's1', update: { sessionUpdate: 'plan', entries: [{ content: 'Check', status: 'completed' }, { content: 'Build', status: 'in_progress' }] } } })
    send({ jsonrpc: '2.0', id: 100, method: 'session/request_permission', params: { sessionId: 's1', toolCall: { toolCallId: 't2', title: 'Run tests', kind: 'execute' }, options: [{ optionId: 'allow', name: 'Allow', kind: 'allow_once' }, { optionId: 'no', name: 'No', kind: 'reject_once' }] } })
  } else if (m.id === 100 && m.result) {
    if (log) fs.appendFileSync(log, JSON.stringify({ permission: m.result }) + '\\n')
    send({ jsonrpc: '2.0', id: promptId, result: { stopReason: 'end_turn' } })
  }
})
`

function asking(asked: unknown[]): AskUser {
  return (prompt) => {
    asked.push(prompt)
    return {
      id: 'ask-1',
      answer: Promise.resolve({ kind: 'permission', decision: 'allow' } as PromptAnswer)
    }
  }
}

describe('the DeepSeek runner', () => {
  it('turns an ACP turn into text, steps, todos, an approval and a done', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-run-'))
    const log = join(dir, 'config.log')
    const events: AgentEvent[] = []
    const asked: unknown[] = []

    const run = runDeepSeek({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, DEEPSEEK_TEST_LOG: log },
      cwd: dir,
      prompt: 'Build the page',
      model: 'deepseek-flash',
      effort: 'medium',
      permissions: 'ask',
      instructions: 'Project notes',
      connectors: {
        pluginDirs: [],
        skillRoots: [],
        mcp: [
          {
            name: 'shop',
            url: 'https://mcp.example/mcp',
            token: 'tok',
            envVar: 'FORGE_MCP_SHOP_TOKEN'
          }
        ],
        alwaysTools: [],
        instructions: '',
        reminder: ''
      },
      ask: asking(asked),
      onEvent: (e) => events.push(e)
    })
    await run.done

    const types = events.map((e) => e.type)
    expect(types).toContain('session')
    expect(types).toContain('text')
    expect(types).toContain('thinking')
    expect(types).toContain('step-start')
    expect(types).toContain('step-output')
    expect(types).toContain('step-end')
    expect(types).toContain('todos')

    const step = events.find((e) => e.type === 'step-start')
    expect(step).toMatchObject({
      step: { id: 't1', label: 'Edit index.html', detail: 'index.html', state: 'running' }
    })
    const end = events.find((e) => e.type === 'step-end')
    expect(end).toMatchObject({ id: 't1', ok: true })
    const todos = events.find((e) => e.type === 'todos')
    expect(todos).toMatchObject({
      items: [
        { text: 'Check', status: 'completed' },
        { text: 'Build', status: 'in_progress' }
      ]
    })
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true, message: null })
    expect(asked).toMatchObject([{ kind: 'permission', title: 'Run tests' }])

    const lines = (await readFile(log, 'utf-8'))
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
    expect(lines).toContainEqual({
      sessionId: 's1',
      configId: 'model',
      value: '["deepseek-account","deepseek-flash"]'
    })
    expect(lines).toContainEqual({ sessionId: 's1', configId: 'reasoning_effort', value: 'high' })
    expect(lines).toContainEqual({
      permission: { outcome: { outcome: 'selected', optionId: 'allow' } }
    })
    const newSession = lines.find((l) => l.newSession)?.newSession
    expect(newSession.mcpServers).toEqual([
      {
        type: 'http',
        name: 'shop',
        url: 'https://mcp.example/mcp',
        headers: [{ name: 'Authorization', value: 'Bearer tok' }]
      }
    ])
    const prompt = lines.find((l) => l.prompt)?.prompt[0]
    expect(prompt.text).toContain('Project notes')
    expect(prompt.text).toContain('Build the page')
  }, 20_000)
})

// Opt-in real turn: DSH_LIVE_DSH_BIN=/path/to/dsh DSH_LIVE_HOME=/path/to/home pnpm test.
const liveDsh = process.env.DSH_LIVE_DSH_BIN
const liveHome = process.env.DSH_LIVE_HOME
describe.skipIf(!liveDsh || !liveHome)('the DeepSeek runner, live', () => {
  it('completes a turn on a signed-in DeepSeek account', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-live-'))
    const patch = join(dir, 'account.yml')
    await writeFile(
      patch,
      '- id: acp\n  config:\n    provider: deepseek-account\n    model: deepseek-flash\n'
    )
    const events: AgentEvent[] = []
    const run = runDeepSeek({
      command: liveDsh!,
      args: ['--profile', 'acp', '--patch', patch],
      env: { ...process.env, DSH_HOME: liveHome! },
      cwd: dir,
      prompt: 'Reply with exactly the word: pong',
      model: 'deepseek-flash',
      permissions: 'skip',
      ask: asking([]),
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
    const text = events
      .filter((e): e is Extract<AgentEvent, { type: 'text' }> => e.type === 'text')
      .map((e) => e.delta)
      .join('')
    expect(text.toLowerCase()).toContain('pong')
  }, 180_000)
})

describe('DeepSeek model values', () => {
  it('sends the route pair, not a bare name, when a resume has no catalog', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-resume-'))
    const log = join(dir, 'config.log')
    const events: AgentEvent[] = []
    const run = runDeepSeek({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, DEEPSEEK_TEST_LOG: log },
      cwd: dir,
      prompt: 'Hello',
      model: 'deepseek-v4-pro',
      sessionId: 's1',
      permissions: 'skip',
      ask: asking([]),
      onEvent: (e) => events.push(e)
    })
    await run.done
    const lines = (await readFile(log, 'utf-8'))
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
    expect(lines).toContainEqual({
      sessionId: 's1',
      configId: 'model',
      value: '["deepseek-account","deepseek-v4-pro"]'
    })
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
  }, 20_000)
})

// Opt-in real run: DSH_LIVE_RUN=1 pnpm test (uses Forge's managed harness and home).
const liveRun = process.env.DSH_LIVE_RUN
describe.skipIf(!liveRun)('the DeepSeek runner, real turn', () => {
  it('creates a file through a tool call', async () => {
    const { managedDeepSeek } = await import('./install')
    const { DSH_HOME, runPatch } = await import('./launch')
    const fs = await import('fs/promises')
    const own = await managedDeepSeek()
    expect(own).toBeTruthy()
    const ws = await mkdtemp(join(tmpdir(), 'forge-dsh-turn-'))
    const patch = await runPatch([], join(ws, 'patch'))
    const events: AgentEvent[] = []
    const run = runDeepSeek({
      command: own!.node,
      args: [own!.launcher, '--profile', 'acp', '--patch', patch],
      env: { ...process.env, DSH_HOME },
      cwd: ws,
      prompt: 'Create a file named hello.txt in the current folder whose contents are exactly: hi',
      model: 'deepseek-flash',
      permissions: 'skip',
      ask: asking([]),
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
    expect(events.some((e) => e.type === 'step-start')).toBe(true)
    expect(await fs.readFile(join(ws, 'hello.txt'), 'utf-8')).toContain('hi')
  }, 240_000)
})

describe('a connector that cannot connect', () => {
  it('does not take the turn with it', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-mcp-'))
    const log = join(dir, 'mcp.log')
    const events: AgentEvent[] = []
    const run = runDeepSeek({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, DEEPSEEK_TEST_LOG: log, FAKE_REJECT_MCP: '1' },
      cwd: dir,
      prompt: 'Hello',
      permissions: 'skip',
      ask: asking([]),
      connectors: {
        pluginDirs: [],
        skillRoots: [],
        mcp: [{ name: 'shop', url: 'https://mcp.example/mcp', token: 'tok', envVar: 'X' }],
        alwaysTools: [],
        instructions: '',
        reminder: ''
      },
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
    const lines = (await readFile(log, 'utf-8'))
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
    const sizes = lines.filter((l) => l.newSession).map((l) => l.newSession.mcpServers.length)
    expect(sizes).toEqual([1, 0])
  }, 20_000)
})

describe('a resumed session that refuses the message', () => {
  it('is retried in a fresh session instead of failing', async () => {
    const events: AgentEvent[] = []
    const run = runDeepSeek({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, FAKE_FAIL_RESUMED_PROMPT: '1' },
      cwd: '/tmp',
      prompt: 'Hello',
      sessionId: 'r1',
      permissions: 'skip',
      ask: asking([]),
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
    expect(events.filter((e) => e.type === 'session').map((e) => e.sessionId)).toEqual(['r1', 's1'])
    expect(events.some((e) => e.type === 'text')).toBe(true)
  }, 20_000)
})

describe('plan first', () => {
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

  const prompts = async (log: string): Promise<string[]> =>
    (await readFile(log, 'utf-8'))
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
      .filter((l) => l.prompt)
      .map((l) => l.prompt[0].text as string)

  it('shows the plan, waits for approval, then builds in the same session', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-plan-'))
    const log = join(dir, 'plan.log')
    const events: AgentEvent[] = []
    const asked: unknown[] = []
    const run = runDeepSeek({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, DEEPSEEK_TEST_LOG: log },
      cwd: dir,
      prompt: 'Build the page',
      planFirst: true,
      permissions: 'skip',
      ask: planning([{ kind: 'plan', approve: true, feedback: 'Keep it blue' }], asked),
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(asked.filter((a) => (a as { kind: string }).kind === 'plan')).toEqual([
      { kind: 'plan', plan: 'Hello' }
    ])
    const sent = await prompts(log)
    expect(sent).toHaveLength(2)
    expect(sent[0]).toContain('Plan first')
    expect(sent[0]).toContain('Build the page')
    expect(sent[1]).toContain('The plan is approved')
    expect(sent[1]).toContain('Keep it blue')
    // One done, after the build, not after the plan.
    expect(events.filter((e) => e.type === 'done')).toEqual([
      { type: 'done', ok: true, message: null }
    ])
    expect(events.at(-1)?.type).toBe('done')
  }, 20_000)

  it('revises the plan on feedback, and ends without building when declined', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-dsh-plan-'))
    const log = join(dir, 'plan.log')
    const events: AgentEvent[] = []
    const asked: unknown[] = []
    const run = runDeepSeek({
      command: process.execPath,
      args: ['-e', FAKE_AGENT],
      env: { ...process.env, DEEPSEEK_TEST_LOG: log },
      cwd: dir,
      prompt: 'Build the page',
      planFirst: true,
      permissions: 'skip',
      ask: planning(
        [
          { kind: 'plan', approve: false, feedback: 'Make it two pages' },
          { kind: 'plan', approve: false, feedback: '' }
        ],
        asked
      ),
      onEvent: (e) => events.push(e)
    })
    await run.done
    expect(asked.filter((a) => (a as { kind: string }).kind === 'plan')).toHaveLength(2)
    const sent = await prompts(log)
    expect(sent).toHaveLength(2)
    expect(sent[1]).toContain('Change the plan: Make it two pages')
    expect(sent[1]).not.toContain('The plan is approved')
    expect(events.filter((e) => e.type === 'done')).toEqual([
      { type: 'done', ok: true, message: null }
    ])
  }, 20_000)
})
