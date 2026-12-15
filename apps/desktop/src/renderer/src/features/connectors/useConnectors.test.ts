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

describe('preview markers', () => {
  it('turn a [preview:/path] line into a card, and leave other text alone', () => {
    expect(splitConnectorMarkers('Done, the menu is new.\n[preview:/menu]')).toEqual([
      { text: 'Done, the menu is new.' },
      { preview: '/menu' }
    ])
    expect(splitConnectorMarkers('[preview:/]')).toEqual([{ preview: '/' }])
    // Only a site path, alone on its line.
    expect(splitConnectorMarkers('See [preview:/x] here')).toEqual([
      { text: 'See [preview:/x] here' }
    ])
    expect(splitConnectorMarkers('[preview:javascript:alert(1)]')).toEqual([
      { text: '[preview:javascript:alert(1)]' }
    ])
  })

  it('reads a video card line', () => {
    expect(splitConnectorMarkers('Made it.\n[video:launch-film]')).toEqual([
      { text: 'Made it.' },
      { video: 'launch-film' }
    ])
  })
})
