import { beforeEach, describe, expect, it, vi } from 'vitest'

const agentProgram = vi.hoisted(() => vi.fn())
const run = vi.hoisted(() => vi.fn())

vi.mock('../locations', () => ({ agentProgram }))
vi.mock('../../../lib/process', () => ({ run }))

const { AGY_VERSION } = await import('../pins')
const { detectAntigravity } = await import('./detect')

beforeEach(() => {
  agentProgram.mockReset()
  run.mockReset()
})

describe('detecting Gemini', () => {
  it('reports Forge’s own copy, its version and the signed-in account', async () => {
    const env = { PATH: '/usr/bin', AGY_CLI_DISABLE_AUTO_UPDATE: 'true' }
    agentProgram.mockResolvedValue({
      bin: '/forge/agy',
      env,
      version: AGY_VERSION,
      managed: true
    })
    run.mockImplementation(async (_file: string, args: string[]) =>
      args[0] === '--version'
        ? { code: 0, stdout: `${AGY_VERSION}\n`, stderr: '' }
        : { code: 0, stdout: 'Signed in as person@example.com\n', stderr: '' }
    )
    const status = await detectAntigravity({ PATH: '/usr/bin' })
    expect(status).toMatchObject({
      id: 'antigravity',
      installed: true,
      path: '/forge/agy',
      version: AGY_VERSION,
      loggedIn: true,
      account: 'person@example.com',
      managed: true
    })
    expect(agentProgram).toHaveBeenCalledWith('antigravity', { PATH: '/usr/bin' }, {})
    expect(run).toHaveBeenCalledWith('/forge/agy', ['--version'], { env, timeoutMs: 20_000 })
    expect(run).toHaveBeenCalledWith('/forge/agy', ['login', '--status'], {
      env,
      timeoutMs: 20_000
    })
  })

  it('is not installed when Forge has no program', async () => {
    agentProgram.mockResolvedValue(null)
    expect(await detectAntigravity({})).toEqual({ id: 'antigravity', installed: false })
    expect(run).not.toHaveBeenCalled()
  })

  it('passes the installed-fallback option through', async () => {
    agentProgram.mockResolvedValue(null)
    await detectAntigravity({}, { allowInstalled: true })
    expect(agentProgram).toHaveBeenCalledWith('antigravity', {}, { allowInstalled: true })
  })
})
