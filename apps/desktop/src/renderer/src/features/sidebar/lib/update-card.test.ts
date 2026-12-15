import { describe, expect, it } from 'vitest'
import { updateCard } from './update-card'

describe('updateCard', () => {
  it('shows nothing while idle or current, unless asked', () => {
    expect(updateCard({ state: 'idle' }, null)).toBeNull()
    expect(updateCard({ state: 'current', version: '0.2.8' }, null)).toBeNull()
    expect(updateCard({ state: 'current', version: '0.2.8' }, 'checking')?.title).toBe(
      'Forge 0.2.8 is up to date'
    )
  })

  it('offers a restart once the update is downloaded', () => {
    const card = updateCard({ state: 'ready', version: '0.2.9' }, 'checking')
    expect(card?.action).toBe('install')
    expect(card?.title).toBe('Restart to update')
  })

  it('counts the download and points .deb installs at the download', () => {
    expect(updateCard({ state: 'downloading', version: '0.2.9', percent: 40 }, null)?.title).toBe(
      'Updating… 40%'
    )
    expect(updateCard({ state: 'manual', version: '0.2.9', url: 'u' }, null)?.action).toBe(
      'download'
    )
  })
})
