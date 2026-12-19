import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ shell: { openExternal: vi.fn() } }))
const { metaSignInUrl } = await import('./signin')

describe('metaSignInUrl', () => {
  it('finds Meta’s device page in what muse login prints', () => {
    expect(metaSignInUrl('  https://auth.meta.com/oauth/device/?code=SJZJ-SPNL')).toBe(
      'https://auth.meta.com/oauth/device/?code=SJZJ-SPNL'
    )
  })

  it('ignores other lines and other sites', () => {
    expect(metaSignInUrl('confirm this code matches:')).toBeNull()
    expect(metaSignInUrl('https://evil.example/auth.meta.com/x')).toBeNull()
  })
})
