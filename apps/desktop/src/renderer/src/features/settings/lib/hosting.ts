import type { SiteDomain } from '@shared/models'

/** A site's address without "https://". */
export const siteHost = (url: string): string => url.replace(/^https?:\/\//, '').replace(/\/$/, '')

/** Each domain state's word and dot in the list of domains. */
export const DOMAIN_LOOK: Record<
  SiteDomain['state'],
  { label: string; tone: 'ok' | 'warn' | 'off'; action: string }
> = {
  verify: { label: 'Waiting for your records', tone: 'warn', action: 'Records' },
  dns: { label: 'Waiting for DNS', tone: 'warn', action: 'Records' },
  certificate: { label: 'Getting https', tone: 'warn', action: 'Details' },
  live: { label: 'Live', tone: 'ok', action: 'Details' },
  failed: { label: 'Needs attention', tone: 'off', action: 'Details' }
}
