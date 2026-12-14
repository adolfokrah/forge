import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SetupProgress } from '@shared/models'

const detectAgents = vi.hoisted(() => vi.fn())
const recheckTools = vi.hoisted(() => vi.fn(async () => []))
const invalidateQueries = vi.hoisted(() => vi.fn(async () => undefined))

vi.mock('@renderer/queries/agents', () => ({ detectAgents }))
vi.mock('@renderer/queries/setup', () => ({ recheckTools }))
vi.mock('@renderer/lib/query', () => ({ queryClient: { invalidateQueries } }))
vi.mock('@renderer/queries/usage', () => ({ usageKey: ['usage'] }))

const { subscribeSetup, useSetup } = await import('./setup')

type ProgressListener = (p: SetupProgress) => void

let listener: ProgressListener | null = null
const signIn = vi.fn()
const signOut = vi.fn()

beforeEach(() => {
  listener = null
  detectAgents.mockClear()
  invalidateQueries.mockClear()
  signIn.mockReset()
  signOut.mockReset()
  useSetup.setState({ progress: {} })
  window.forge = {
    setup: {
      signIn,
      signOut,
      onProgress: (cb: ProgressListener) => {
        listener = cb
        return () => {}
      }
    }
  } as unknown as Window['forge']
})

const emit = (p: SetupProgress): void => listener?.(p)

describe('setup progress', () => {
  it('checks every AI again when its sign-in is under way, fails or finishes', () => {
    const off = subscribeSetup()
    for (const target of [
      'claude-login',
      'codex-login',
      'deepseek-login',
      'antigravity-login'
    ] as const) {
      for (const state of ['waiting', 'failed', 'done'] as const) {
        detectAgents.mockClear()
        emit({ target, state, percent: null, message: 'Signing in…' })
        expect(detectAgents, `${target} ${state}`).toHaveBeenCalledTimes(1)
      }
    }
    off()
  })

  it('refreshes the AI accounts’ usage after a sign-in', () => {
    const off = subscribeSetup()
    emit({ target: 'antigravity-login', state: 'done', percent: null, message: 'Signed in.' })
    expect(invalidateQueries).toHaveBeenCalledWith({ queryKey: ['usage'] })
    off()
  })

  it('keeps an immediate sign-in failure where the row and card can show it', async () => {
    signIn.mockResolvedValue({
      success: false,
      error: {
        code: 'SETUP_SIGN_IN_FAILED',
        message: 'Gemini isn’t set up yet. Set it up in Settings › AI first.'
      }
    })
    await useSetup.getState().signIn('antigravity')
    expect(useSetup.getState().progress['antigravity-login']).toMatchObject({
      target: 'antigravity-login',
      state: 'failed',
      message: 'Gemini isn’t set up yet. Set it up in Settings › AI first.'
    })
  })

  it('forgets a waiting sign-in when the account signs out', async () => {
    signOut.mockResolvedValue({ success: true, data: null })
    useSetup.setState({
      progress: {
        'antigravity-login': {
          target: 'antigravity-login',
          state: 'waiting',
          percent: null,
          message: 'Finish signing in in your browser…'
        }
      }
    })
    await useSetup.getState().signOut('antigravity')
    expect(useSetup.getState().progress['antigravity-login']).toBeUndefined()
  })
})
