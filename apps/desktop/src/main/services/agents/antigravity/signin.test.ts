import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RunOptions, RunResult } from '../../../lib/process'

const run = vi.hoisted(() =>
  vi.fn<(file: string, args: string[], opts: RunOptions) => Promise<RunResult>>()
)
const progress = vi.hoisted(() => vi.fn())
const agentProgram = vi.hoisted(() => vi.fn())
const getUserEnv = vi.hoisted(() => vi.fn(async () => ({ PATH: '/usr/bin' })))
const accountPickerEnv = vi.hoisted(() => vi.fn())

vi.mock('../../../lib/process', () => ({ run }))
vi.mock('../../system/setup-progress', () => ({ progress }))
vi.mock('../locations', () => ({ agentProgram }))
vi.mock('../shell-env', () => ({ getUserEnv }))
vi.mock('./account-picker', () => ({ accountPickerEnv }))

const AGY = { bin: '/bin/agy', env: { PATH: '/usr/bin' }, version: null, managed: false }

beforeEach(async () => {
  vi.resetModules()
  run.mockReset()
  progress.mockReset()
  agentProgram.mockReset()
  agentProgram.mockResolvedValue(AGY)
  accountPickerEnv.mockReset()
  accountPickerEnv.mockResolvedValue(null)
})

describe('Google sign-in for Gemini', () => {
  it('tells both surfaces it is waiting, then that it is signed in', async () => {
    let finish!: (r: RunResult) => void
    run.mockReturnValue(
      new Promise<RunResult>((resolve) => {
        finish = resolve
      })
    )
    const { startAntigravitySignIn } = await import('./signin')
    const pending = startAntigravitySignIn()
    await vi.waitFor(() =>
      expect(progress).toHaveBeenCalledWith({
        target: 'antigravity-login',
        state: 'waiting',
        percent: null,
        message: 'Finish signing in in your browser…'
      })
    )
    finish({ code: 0, stdout: '', stderr: '' })
    await pending
    expect(progress).toHaveBeenCalledWith({
      target: 'antigravity-login',
      state: 'done',
      percent: null,
      message: 'Signed in.'
    })
  })

  it('reports a failed sign-in', async () => {
    run.mockResolvedValue({ code: 1, stdout: '', stderr: 'no code' })
    const { startAntigravitySignIn } = await import('./signin')
    await startAntigravitySignIn()
    await vi.waitFor(() =>
      expect(progress).toHaveBeenCalledWith({
        target: 'antigravity-login',
        state: 'failed',
        percent: null,
        message: 'Google sign-in did not finish.'
      })
    )
  })

  it('opens the browser with the account picker and cleans it up afterwards', async () => {
    const cleanup = vi.fn(async () => undefined)
    const pickerEnv = { PATH: '/picker:/usr/bin' }
    accountPickerEnv.mockResolvedValue({ env: pickerEnv, cleanup })
    run.mockResolvedValue({ code: 0, stdout: '', stderr: '' })
    const { startAntigravitySignIn } = await import('./signin')
    await startAntigravitySignIn()
    expect(run).toHaveBeenCalledWith(
      '/bin/agy',
      ['login'],
      expect.objectContaining({ env: pickerEnv })
    )
    expect(cleanup).toHaveBeenCalled()
  })

  it('replaces a browser sign-in that is still waiting', async () => {
    let finishSecond!: (r: RunResult) => void
    const aborted: AbortSignal[] = []
    run
      .mockImplementationOnce((_file, _args, opts) => {
        return new Promise<RunResult>((resolve) => {
          if (opts.signal) aborted.push(opts.signal)
          opts.signal?.addEventListener(
            'abort',
            () => resolve({ code: 1, stdout: '', stderr: '' }),
            { once: true }
          )
        })
      })
      .mockImplementationOnce((_file, _args, opts) => {
        return new Promise<RunResult>((resolve) => {
          if (opts.signal) aborted.push(opts.signal)
          finishSecond = resolve
        })
      })
    const { startAntigravitySignIn } = await import('./signin')
    const first = startAntigravitySignIn()
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(1))
    const second = startAntigravitySignIn()
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(2))
    expect(aborted[0]?.aborted).toBe(true)
    await first
    finishSecond({ code: 0, stdout: '', stderr: '' })
    await second
    expect(progress).toHaveBeenLastCalledWith({
      target: 'antigravity-login',
      state: 'done',
      percent: null,
      message: 'Signed in.'
    })
  })

  it('cancels a waiting browser sign-in before signing out', async () => {
    run
      .mockImplementationOnce((_file, _args, opts) => {
        return new Promise<RunResult>((resolve) => {
          opts.signal?.addEventListener(
            'abort',
            () => resolve({ code: 1, stdout: '', stderr: '' }),
            { once: true }
          )
        })
      })
      .mockResolvedValueOnce({ code: 0, stdout: 'Signed out.', stderr: '' })
    const { signOutAntigravity, startAntigravitySignIn } = await import('./signin')
    const pending = startAntigravitySignIn()
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(1))
    const login = run.mock.calls[0][2].signal
    expect(login).toBeDefined()
    await signOutAntigravity()
    expect(login!.aborted).toBe(true)
    await pending
    expect(run.mock.calls[1]?.[1]).toEqual(['logout'])
    expect(progress).not.toHaveBeenCalledWith(expect.objectContaining({ state: 'failed' }))
  })
})
