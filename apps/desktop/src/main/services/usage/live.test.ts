import { existsSync } from 'fs'
import { homedir } from 'os'
import { join } from 'path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { closeDb, openDb } from '../../lib/db'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  app: { getVersion: () => '0' }
}))
const { refreshAntigravityUsage, refreshDeepSeekUsage } = await import('./usage')

beforeAll(() => openDb(':memory:'))
afterAll(() => closeDb())

const live = existsSync(join(homedir(), '.local/bin/agy'))
describe.skipIf(!live)('live usage sources', () => {
  it('reads DeepSeek balance and Gemini quotas', async () => {
    const deepseek = await refreshDeepSeekUsage()
    expect(deepseek?.balance?.amount).toMatch(/^-?\d+\.\d+$/) // overspent accounts go below zero
    // The live check uses the developer's installed CLI; Forge itself uses its own copy.
    const gemini = await refreshAntigravityUsage({ allowInstalled: true })
    expect(gemini?.windows.length).toBeGreaterThan(0)
    console.log(
      'USAGE',
      JSON.stringify({
        deepseek: deepseek?.balance,
        spent: deepseek?.spent,
        gemini: gemini?.windows
      })
    )
  }, 60_000)
})
