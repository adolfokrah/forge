import { describe, expect, it, vi } from 'vitest'
import { active, cancelMessage, isBusy, isChatBusy } from './active-runs'

const run = (
  projectId: string
): { projectId: string; done: Promise<void>; cancel: () => void } => ({
  projectId,
  done: Promise.resolve(),
  cancel: vi.fn()
})

describe('turns running in several chats of a project', () => {
  it('counts the project busy while any of its chats works', () => {
    active.set('a', run('p'))
    active.set('b', run('p'))
    expect(isBusy('p')).toBe(true)
    expect(isChatBusy('a')).toBe(true)
    active.delete('a')
    expect(isBusy('p')).toBe(true)
    active.delete('b')
    expect(isBusy('p')).toBe(false)
    expect(isBusy('other')).toBe(false)
  })

  it('stops only the chat asked for, or every chat of a project removed', () => {
    const a = run('p')
    const b = run('p')
    const c = run('q')
    active.set('a', a).set('b', b).set('c', c)
    cancelMessage('p', 'a')
    expect(a.cancel).toHaveBeenCalledOnce()
    expect(b.cancel).not.toHaveBeenCalled()
    // A chat id from another project stops nothing.
    cancelMessage('p', 'c')
    expect(c.cancel).not.toHaveBeenCalled()
    cancelMessage('p')
    expect(b.cancel).toHaveBeenCalledOnce()
    expect(c.cancel).not.toHaveBeenCalled()
    active.clear()
  })
})
