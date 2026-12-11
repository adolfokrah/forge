/** The Neon tab's sections. */
export const SECTIONS = [
  { id: 'database', label: 'Database' },
  { id: 'files', label: 'Storage' },
  { id: 'accounts', label: 'Accounts' }
] as const

/** One of the Neon tab's sections. */
export type Section = (typeof SECTIONS)[number]['id']
