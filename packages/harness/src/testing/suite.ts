// The conformance suite: the same checks for every harness, run against a stand-in
// for its AI (see fake-acp-agent.ts for the messages a stand-in answers).

import { spawn } from 'child_process'
import { mkdtemp } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import type { Harness, HarnessHost, Program } from '../contract/harness'
import type { Run, Turn } from '../contract/turn'
import { checkTurnEvents } from './check'
import { fakeTurn, type FakeAnswers } from './turn'

export interface ConformanceSetup {
  /** The program that runs the stand-in AI (the real harness's protocol, scripted). */
  program: () => Program | Promise<Program>
  /** How to start programs; plain `child_process.spawn` by default. */
  host?: HarnessHost
  /** Settings every turn in the suite starts from (a model id the stand-in knows, say). */
  turn?: Partial<Turn>
  /** Milliseconds a turn may take. */
  timeoutMs?: number
}

/** Plain `child_process.spawn`, and a fresh data folder for the run. */
const plainHost = async (): Promise<HarnessHost> => ({
  spawn: (command, args, options) => spawn(command, args, options),
  dataDir: await mkdtemp(join(tmpdir(), 'harness-data-'))
})

/** Registers the conformance tests for one harness. */
export function describeHarness(harness: Harness, setup: ConformanceSetup): void {
  const timeout = setup.timeoutMs ?? 20_000

  const start = async (
    overrides: Partial<Turn> = {},
    answers: FakeAnswers = {}
  ): Promise<ReturnType<typeof fakeTurn> & { run: Run }> => {
    const cwd = await mkdtemp(join(tmpdir(), `harness-${harness.id}-`))
    const fake = fakeTurn(cwd, { ...setup.turn, ...overrides }, answers)
    const run = await harness.run(
      fake.turn,
      await setup.program(),
      setup.host ?? (await plainHost())
    )
    return { ...fake, run }
  }

  describe(`the ${harness.id} harness`, () => {
    it('answers a message and ends with one "done"', { timeout }, async () => {
      const { run, events } = await start()
      await run.done
      expect(checkTurnEvents(events)).toEqual([])
      expect(events.some((e) => e.type === 'session')).toBe(true)
      expect(events.some((e) => e.type === 'text')).toBe(true)
      expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
    })

    it('asks before a tool in "Always ask", and runs it once allowed', { timeout }, async () => {
      const { run, events, asked } = await start({ prompt: 'USE_TOOL', permissions: 'ask' })
      await run.done
      expect(checkTurnEvents(events)).toEqual([])
      expect(asked.some((p) => p.kind === 'permission')).toBe(true)
      expect(events).toContainEqual(expect.objectContaining({ type: 'step-end', ok: true }))
    })

    it('does not run a tool the person refused', { timeout }, async () => {
      const { run, events } = await start(
        { prompt: 'USE_TOOL', permissions: 'ask' },
        { permission: 'deny' }
      )
      await run.done
      expect(checkTurnEvents(events)).toEqual([])
      expect(events).not.toContainEqual(expect.objectContaining({ type: 'step-end', ok: true }))
    })

    it('runs tools without asking when permissions are skipped', { timeout }, async () => {
      const { run, events, asked } = await start({ prompt: 'USE_TOOL', permissions: 'skip' })
      await run.done
      expect(checkTurnEvents(events)).toEqual([])
      expect(asked.filter((p) => p.kind === 'permission')).toEqual([])
    })

    it('follows a permission level changed mid-reply', { timeout }, async () => {
      const { run, events, asked } = await start({ prompt: 'SLOW_TOOL', permissions: 'ask' })
      // A harness that can't change course mid-reply follows it from the next message.
      if (!run.setPermissions) return void (await run.done)
      run.setPermissions('skip')
      await run.done
      expect(checkTurnEvents(events)).toEqual([])
      expect(asked.filter((p) => p.kind === 'permission')).toEqual([])
      expect(events).toContainEqual(expect.objectContaining({ type: 'step-end', ok: true }))
    })

    it('stops when cancelled', { timeout }, async () => {
      const { run, events } = await start({ prompt: 'WAIT' })
      await new Promise((r) => setTimeout(r, 500))
      run.cancel()
      await run.done
      expect(checkTurnEvents(events)).toEqual([])
      expect(events.at(-1)).toMatchObject({ type: 'done', ok: false })
    })

    it('starts a fresh conversation when the saved one is gone', { timeout }, async () => {
      const { run, events } = await start({ sessionId: 'gone', recap: 'Earlier: hi.\n\n' })
      await run.done
      expect(checkTurnEvents(events)).toEqual([])
      expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
      const session = events.find((e) => e.type === 'session')
      expect(session).toBeDefined()
      expect(session).not.toMatchObject({ sessionId: 'gone' })
    })

    it('plans first and builds once the plan is approved', { timeout }, async () => {
      const { run, events, asked } = await start({ planFirst: true })
      await run.done
      expect(checkTurnEvents(events)).toEqual([])
      expect(asked.some((p) => p.kind === 'plan')).toBe(true)
      expect(events.at(-1)).toMatchObject({ type: 'done', ok: true })
    })
  })
}
