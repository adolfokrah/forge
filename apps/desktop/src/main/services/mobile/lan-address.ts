import type { NetworkInterfaceInfo } from 'os'

// The address a phone on the same Wi-Fi uses to reach this computer's app server.

/** Interfaces that are never the local network: VPNs, Docker, virtual machines. */
const VIRTUAL = /^(utun|tun|tap|docker|br-|veth|vboxnet|vmnet|bridge|awdl|llw|lo)/i

/** This computer's local-network IPv4 address (Wi-Fi or Ethernet first), or null. */
export function lanAddress(interfaces: NodeJS.Dict<NetworkInterfaceInfo[]>): string | null {
  const found: { name: string; address: string }[] = []
  for (const [name, list] of Object.entries(interfaces))
    for (const i of list ?? [])
      if (i.family === 'IPv4' && !i.internal && !VIRTUAL.test(name))
        found.push({ name, address: i.address })
  const rank = (a: string): number =>
    a.startsWith('192.168.')
      ? 0
      : a.startsWith('10.')
        ? 1
        : /^172\.(1[6-9]|2\d|3[01])\./.test(a)
          ? 2
          : 3
  found.sort((a, b) => rank(a.address) - rank(b.address) || a.name.localeCompare(b.name))
  return found[0]?.address ?? null
}

/** The address Expo Go opens for an app served on `port`. */
export function expoUrl(address: string, port: number): string {
  return `exp://${address}:${port}`
}
