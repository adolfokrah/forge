import { beforeEach, describe, expect, it, vi } from 'vitest'

const managedAntigravity = vi.hoisted(() => vi.fn())
const managedAgent = vi.hoisted(() => vi.fn())
const managedDeepSeek = vi.hoisted(() => vi.fn())
const which = vi.hoisted(() => vi.fn())

vi.mock('./antigravity/install', () => ({ managedAntigravity }))
vi.mock('./managed', () => ({ managedAgent }))
vi.mock('./deepseek/install', () => ({ managedDeepSeek }))
vi.mock('./shell-env', () => ({
  which,
  mergePath: (dir: string, path?: string): string => (path ? `${dir}:${path}` : dir)
}))

vi.stubEnv('ELECTRON_RENDERER_URL', '')
vi.stubEnv('FORGE_MANAGED_ONLY', '')
const { AGY_VERSION } = await import('./pins')
const { agentProgram } = await import('./locations')

beforeEach(() => {
  managedAntigravity.mockReset()
  managedAgent.mockReset()
  managedDeepSeek.mockReset()
  which.mockReset()
})

describe('the Gemini program', () => {
  it('prefers Forge’s own copy and turns off its self-updater', async () => {
    managedAntigravity.mockResolvedValue({ bin: '/forge/agy', version: AGY_VERSION })
    const env = { PATH: '/usr/bin', HOME: '/h', AGY_CLI_DISABLE_AUTO_UPDATE: '0' }
    const prog = await agentProgram('antigravity', env)
    expect(prog).toMatchObject({
      bin: '/forge/agy',
      version: AGY_VERSION,
      managed: true
    })
    expect(prog?.env.AGY_CLI_DISABLE_AUTO_UPDATE).toBe('true')
    expect(env.AGY_CLI_DISABLE_AUTO_UPDATE).toBe('0')
    expect(which).not.toHaveBeenCalled()
  })

  it('uses an installed Gemini CLI only when Forge allows it', async () => {
    managedAntigravity.mockResolvedValue(null)
    which.mockResolvedValue('/usr/local/bin/agy')
    expect(await agentProgram('antigravity', { PATH: '/usr/bin' })).toBeNull()
    const prog = await agentProgram('antigravity', { PATH: '/usr/bin' }, { allowInstalled: true })
    expect(prog).toMatchObject({ bin: '/usr/local/bin/agy', version: null, managed: false })
    expect(prog?.env.AGY_CLI_DISABLE_AUTO_UPDATE).toBeUndefined()
    expect(which).toHaveBeenCalledWith('agy', expect.any(Object))
  })
})
