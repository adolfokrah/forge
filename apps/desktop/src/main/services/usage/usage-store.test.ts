import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

const emit = vi.hoisted(() => vi.fn())
vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  app: { getVersion: () => '0' }
}))
vi.mock('../../lib/events', () => ({ emit }))

const { closeDb, getDb, openDb } = await import('../../lib/db')
const { clearAgentUsage, isBlocked, recordClaudeRateLimit } = await import('./usage')

beforeAll(() => openDb(':memory:'))
afterAll(() => closeDb())
beforeEach(() => {
  getDb().exec('DELETE FROM kv')
  emit.mockClear()
})

describe('the plan usage cache', () => {
  it('forgets a cached Claude limit when its account changes', () => {
    recordClaudeRateLimit({
      status: 'rejected',
      resetsAt: Math.floor(Date.now() / 1000) + 3600
    })
    expect(isBlocked('claude')).toMatchObject({ blocked: true })
    expect(emit).toHaveBeenCalledWith('usage:changed', {
      agent: 'claude',
      usage: expect.objectContaining({ blocked: true })
    })

    emit.mockClear()
    clearAgentUsage('claude')
    expect(isBlocked('claude')).toBeNull()
    expect(emit).toHaveBeenCalledWith('usage:changed', { agent: 'claude', usage: null })
  })
})
