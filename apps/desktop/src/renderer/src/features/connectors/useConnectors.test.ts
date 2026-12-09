import { describe, expect, it } from 'vitest'
import { splitConnectorMarkers } from './useConnectors'

describe('connector suggestions in chat', () => {
  it('turns [connect:<id>] lines into cards and keeps the text around them', () => {
    expect(
      splitConnectorMarkers(
        'Saving bookings needs a database.\n[connect:neon]\nThen I can build it.'
      )
    ).toEqual([
      { text: 'Saving bookings needs a database.' },
      { connector: 'neon' },
      { text: 'Then I can build it.' }
    ])
    expect(splitConnectorMarkers('Use [connect:neon] inline')).toEqual([
      { text: 'Use [connect:neon] inline' }
    ])
  })
})
