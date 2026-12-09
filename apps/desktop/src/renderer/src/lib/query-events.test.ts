import { afterEach, describe, expect, it, vi } from 'vitest'
import { QueryClient } from '@tanstack/react-query'
import { keysFor, throttled } from './query-events'

describe('which queries an event refreshes', () => {
  it('files changing on disk refreshes only that project’s code', () => {
    expect(keysFor({ type: 'files', projectId: 'p1' })).toEqual([['code', 'p1']])
  })

  it('a saved version refreshes code, history and whether the live site is behind', () => {
    expect(keysFor({ type: 'history', projectId: 'p1' })).toEqual([
      ['code', 'p1'],
      ['history', 'p1'],
      ['hosting', 'p1']
    ])
  })

  it('a finished reply refreshes what the AI can change', () => {
    const keys = keysFor({ type: 'reply-done', projectId: 'p1' })
    expect(keys).toContainEqual(['connectors', 'p1'])
    expect(keys).toContainEqual(['settings', 'p1'])
    expect(keys.every((k) => k[1] === 'p1')).toBe(true)
  })
})

describe('throttled refresh', () => {
  afterEach(() => vi.useRealTimers())

  it('refreshes a key once per burst of events', () => {
    vi.useFakeTimers()
    const client = new QueryClient()
    const spy = vi.spyOn(client, 'invalidateQueries').mockResolvedValue()
    const soon = throttled(client, 300)
    soon(['code', 'p1'])
    soon(['code', 'p1'])
    soon(['code', 'p2'])
    expect(spy).not.toHaveBeenCalled()
    vi.advanceTimersByTime(300)
    expect(spy).toHaveBeenCalledTimes(2)
    expect(spy).toHaveBeenCalledWith({ queryKey: ['code', 'p1'] })
    expect(spy).toHaveBeenCalledWith({ queryKey: ['code', 'p2'] })
    soon(['code', 'p1'])
    vi.advanceTimersByTime(300)
    expect(spy).toHaveBeenCalledTimes(3)
  })
})
