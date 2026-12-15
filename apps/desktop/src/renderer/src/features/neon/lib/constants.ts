/** The Neon page's sections. */
export const SECTIONS = [
  { id: 'database', label: 'Database' },
  { id: 'files', label: 'Storage' },
  { id: 'accounts', label: 'Accounts' }
] as const

/** One of the Neon page's sections. */
export type Section = (typeof SECTIONS)[number]['id']

/** "Open in Neon": Neon's site, one of the links its connector lists (main only opens those). */
export const NEON_SITE = 'https://neon.com'
