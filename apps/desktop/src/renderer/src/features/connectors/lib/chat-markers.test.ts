import { describe, expect, it } from 'vitest'
import { splitConnectorMarkers } from './chat-markers'

describe('card lines in a reply', () => {
  it('turns each card line into its card, keeping the text around them', () => {
    expect(
      splitConnectorMarkers(
        'Done.\n[preview:/menu]\n[video:launch-film]\n[design:pricing-a]\n[app]\n[connect:neon]'
      )
    ).toEqual([
      { text: 'Done.' },
      { preview: '/menu' },
      { video: 'launch-film' },
      { design: 'pricing-a' },
      { app: true },
      { connector: 'neon' }
    ])
  })

  it('leaves look-alikes inside a sentence as text', () => {
    expect(splitConnectorMarkers('See [design:x] here, or [app] there.')).toEqual([
      { text: 'See [design:x] here, or [app] there.' }
    ])
  })
})
