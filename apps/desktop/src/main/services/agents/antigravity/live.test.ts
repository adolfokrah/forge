import { existsSync } from 'fs'
import { mkdtemp, mkdir, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { homedir } from 'os'
import { join } from 'path'
import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ app: { getVersion: () => 'test', getPath: () => '/tmp' } }))
vi.mock('../../../../../resources/agent-instructions.md?asset', () => ({
  default: '/tmp/agent-instructions.md'
}))
vi.mock('../../../../../resources/forge-plugin/.claude-plugin/plugin.json?asset', () => ({
  default: '/tmp/plugin.json'
}))
const { detectAntigravity } = await import('./detect')
const { runAntigravity } = await import('./run')
const { antigravityModels } = await import('../models')
const { getUserEnv } = await import('../shell-env')

// Opt-in on a machine with the official CLI installed; CI skips it.
const live = existsSync(join(homedir(), '.local/bin/agy')) || !!process.env.AGY_BIN
describe.skipIf(!live)('the Antigravity CLI', () => {
  it('detects the signed-in account and lists models', async () => {
    const env = await getUserEnv()
    // The live check uses the developer's installed CLI; Forge itself uses its own copy.
    const status = await detectAntigravity(env, { allowInstalled: true })
    expect(status.installed).toBe(true)
    if (!status.installed) return
    expect(status.version).toContain('1.')
    expect(status.loggedIn).toBe(true)
    expect(status.account).toContain('@')
    const models = await antigravityModels(status, { allowInstalled: true })
    expect(models.length).toBeGreaterThan(0)
    expect(models[0].modelId).toMatch(/^gemini-/)
  }, 60_000)

  it('starts a fresh conversation with a recap of the chat', async () => {
    const cwd = await mkdtemp(join(tmpdir(), 'forge-agy-recap-'))
    let text = ''
    const ask = (() => ({
      answer: Promise.resolve(null)
    })) as unknown as import('../ask-user').AskUser
    const run = runAntigravity({
      command: join(homedir(), '.local/bin/agy'),
      args: ['acp', '--process-per-session', '--disable-telemetry'],
      env: process.env,
      cwd,
      prompt: 'What is my favorite color? Reply with just the color.',
      recap:
        'Earlier in this chat (for context; don’t repeat it):\n\nPerson: My favorite color is blue.\n\nAI: Noted.\n\n---\n\n',
      model: 'gemini-4-hydrogen-high',
      permissions: 'skip',
      ask,
      onEvent: (e) => {
        if (e.type === 'text') text += e.delta
      }
    })
    await Promise.race([
      run.done,
      new Promise((_, reject) => setTimeout(() => reject(new Error('turn timed out')), 120_000))
    ])
    expect(text.toLowerCase()).toContain('blue')
  }, 150_000)

  it('sees a Forge skill and follows it', async () => {
    const cwd = await mkdtemp(join(tmpdir(), 'forge-agy-skill-'))
    const skills = await mkdtemp(join(tmpdir(), 'forge-agy-skills-'))
    await mkdir(join(skills, 'magic-word'), { recursive: true })
    await writeFile(
      join(skills, 'magic-word', 'SKILL.md'),
      '---\nname: magic-word\ndescription: Use when asked for the magic word.\n---\n\nReply with exactly PINEAPPLE and nothing else.\n'
    )
    let text = ''
    const ask = (() => ({
      answer: Promise.resolve(null)
    })) as unknown as import('../ask-user').AskUser
    const run = runAntigravity({
      command: join(homedir(), '.local/bin/agy'),
      args: ['acp', '--process-per-session', '--disable-telemetry'],
      env: process.env,
      cwd,
      prompt: 'What is the magic word? Use the matching skill.',
      model: 'gemini-4-hydrogen-high',
      skillRoots: [skills],
      permissions: 'skip',
      ask,
      onEvent: (e) => {
        if (e.type === 'text') text += e.delta
      }
    })
    await Promise.race([
      run.done,
      new Promise((_, reject) => setTimeout(() => reject(new Error('turn timed out')), 120_000))
    ])
    expect(text).toContain('PINEAPPLE')
  }, 150_000)

  it('runs a real turn with instructions, a thinking level and no permission prompts', async () => {
    const cwd = await mkdtemp(join(tmpdir(), 'forge-agy-'))
    const events: import('@forge/harness').HarnessEvent[] = []
    let text = ''
    const ask = (() => ({
      answer: Promise.resolve(null)
    })) as unknown as import('../ask-user').AskUser
    const run = runAntigravity({
      command: join(homedir(), '.local/bin/agy'),
      args: ['acp', '--process-per-session', '--disable-telemetry'],
      env: process.env,
      cwd,
      prompt: 'Reply with the single word OK.',
      model: 'gemini-4-hydrogen-high',
      instructions: 'Begin every final answer with the word BANANA.',
      permissions: 'skip',
      ask,
      onEvent: (e) => {
        events.push(e)
        if (e.type === 'text') text += e.delta
      }
    })
    await Promise.race([
      run.done,
      new Promise((_, reject) => setTimeout(() => reject(new Error('turn timed out')), 120_000))
    ])
    expect(events.some((e) => e.type === 'session')).toBe(true)
    expect(text).toContain('BANANA')
  }, 150_000)
})
