import { describe, expect, it } from 'vitest'
import { logTabs } from './log-tabs'

describe('the Logs panel tabs', () => {
  it('has a tab for each stream, the server first, and the live site once published', () => {
    const tabs = logTabs(
      { Publish: ['built'], Server: ['ready'], Worker: ['tick'] },
      { phone: false, published: true, first: 'Server' }
    )
    expect(tabs.map((t) => t.id)).toEqual(['Server', 'Publish', 'Worker', 'Live site'])
  })

  it('always has the server tab, even before it logs', () => {
    expect(logTabs({}, { phone: false, published: false, first: 'Server' })).toEqual([
      { id: 'Server', kind: 'plain', lines: [] }
    ])
  })

  it('moves what the phone logs into its own tab', () => {
    const tabs = logTabs(
      { Server: ['ready'], 'Mobile app': ['Metro waiting', ' LOG  hello'] },
      { phone: true, published: false, first: 'Server' }
    )
    expect(tabs).toEqual([
      { id: 'Server', kind: 'plain', lines: ['ready'] },
      { id: 'Mobile app', kind: 'plain', lines: ['Metro waiting'] },
      { id: 'On the phone', kind: 'phone', lines: [' LOG  hello'] }
    ])
  })
})
