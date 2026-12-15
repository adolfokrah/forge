import { describe, expect, it } from 'vitest'
import type { NetworkInterfaceInfo } from 'os'
import { expoUrl, lanAddress } from './lan-address'

const v4 = (address: string, internal = false): NetworkInterfaceInfo =>
  ({ address, family: 'IPv4', internal, netmask: '', mac: '', cidr: null }) as NetworkInterfaceInfo

describe('lanAddress', () => {
  it('picks the Wi-Fi address, not loopback, VPNs or Docker', () => {
    expect(
      lanAddress({
        lo0: [v4('127.0.0.1', true)],
        utun3: [v4('100.64.0.2')],
        docker0: [v4('172.17.0.1')],
        en0: [v4('192.168.1.23')]
      })
    ).toBe('192.168.1.23')
  })

  it('says when there is no network', () => {
    expect(lanAddress({ lo0: [v4('127.0.0.1', true)] })).toBeNull()
  })

  it('makes the Expo Go address', () => {
    expect(expoUrl('192.168.1.23', 8081)).toBe('exp://192.168.1.23:8081')
  })
})
