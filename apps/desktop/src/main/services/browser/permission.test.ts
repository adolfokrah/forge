import { describe, expect, it } from 'vitest'
import { allowed, setAsker } from './permission'

const asker = (decision: 'allow' | 'always' | 'deny' | null) => () => ({
  id: 'x',
  answer: Promise.resolve(decision ? ({ kind: 'permission', decision } as const) : null)
})

describe('the browser tools asking the person', () => {
  it('goes ahead only on their yes', async () => {
    const stop = setAsker('p', asker('allow'))
    expect(await allowed('p', 'Type on example.com?', '')).toBe(true)
    stop()
    setAsker('p', asker('deny'))
    expect(await allowed('p', 'Type on example.com?', '')).toBe(false)
  })

  it('says no when the run stopped, or no reply is running', async () => {
    setAsker('q', asker(null))
    expect(await allowed('q', 't', '')).toBe(false)
    expect(await allowed('nobody', 't', '')).toBe(false)
  })

  it('forgets the asker when its run ends, not a newer run’s', async () => {
    const stopOld = setAsker('r', asker('allow'))
    setAsker('r', asker('allow'))
    stopOld()
    expect(await allowed('r', 't', '')).toBe(true)
  })

  it('lets an older chat ask again once a newer one ends', async () => {
    setAsker('s', asker('deny'))
    const stopNew = setAsker('s', asker('allow'))
    expect(await allowed('s', 't', '')).toBe(true)
    stopNew()
    expect(await allowed('s', 't', '')).toBe(false)
  })
})
