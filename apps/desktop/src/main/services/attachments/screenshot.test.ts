import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ BrowserWindow: class {}, session: {} }))
const { isPrivateAddress, reachesPrivate } = await import('./screenshot')

describe('site screenshots stay on the public internet', () => {
  it('knows private and local addresses', () => {
    for (const ip of [
      '127.0.0.1',
      '10.1.2.3',
      '192.168.1.1',
      '172.16.0.9',
      '169.254.169.254',
      '0.0.0.0',
      '::1',
      'fd00::1',
      'fe80::1',
      '::ffff:127.0.0.1',
      '100.64.0.1'
    ])
      expect(isPrivateAddress(ip), ip).toBe(true)
    for (const ip of ['8.8.8.8', '1.1.1.1', '172.32.0.1', '2606:4700::1111'])
      expect(isPrivateAddress(ip), ip).toBe(false)
  })

  it('refuses links to this computer or the local network', async () => {
    expect(await reachesPrivate('http://localhost:5173/')).toBe(true)
    expect(await reachesPrivate('http://127.0.0.1:8080/admin')).toBe(true)
    expect(await reachesPrivate('http://[::1]/')).toBe(true)
    expect(await reachesPrivate('http://169.254.169.254/latest/meta-data')).toBe(true)
    expect(await reachesPrivate('http://app.localhost/')).toBe(true)
    expect(await reachesPrivate('https://8.8.8.8/')).toBe(false)
  })
})
