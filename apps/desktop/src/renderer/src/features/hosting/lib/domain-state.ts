import type { SiteDomain } from '@shared/models'
import type { IconName } from '@renderer/lib/icons'

/** Each domain state's words and icon in the domains dialog. */
export const STATE: Record<SiteDomain['state'], { label: string; icon: IconName }> = {
  verify: { label: 'Waiting for your records', icon: 'watch' },
  dns: { label: 'Waiting for DNS', icon: 'watch' },
  certificate: { label: 'Getting https', icon: 'loading' },
  live: { label: 'Live', icon: 'pass-filled' },
  failed: { label: 'Needs attention', icon: 'error' }
}

/** "Live" for a working domain, else where it's up to. */
export const domainNote = (d: SiteDomain): string =>
  d.state === 'live' ? 'Live' : d.state === 'failed' ? 'Needs attention' : 'Setting up'
