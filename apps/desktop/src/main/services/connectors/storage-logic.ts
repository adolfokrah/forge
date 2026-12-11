// The pure parts of Neon file storage: names and the env keys the site gets.

/** What the site gets in .env.local. The secret is server-only; the public URL is safe. */
export const STORAGE_ENV = {
  keyId: 'NEON_STORAGE_KEY_ID',
  secret: 'NEON_STORAGE_SECRET',
  url: 'NEON_STORAGE_URL',
  region: 'NEON_STORAGE_REGION',
  bucket: 'NEON_STORAGE_BUCKET',
  publicBucket: 'NEON_STORAGE_PUBLIC_BUCKET',
  publicUrl: 'VITE_NEON_STORAGE_PUBLIC_URL'
} as const

/** Bucket names: lowercase letters, digits and hyphens, 3-63 long, starting and ending with a letter or digit. */
export function bucketNames(siteName: string): { files: string; public: string } {
  const base =
    siteName
      .normalize('NFKD')
      .replace(/\p{M}/gu, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48)
      .replace(/-+$/, '') || 'site'
  return { files: `${base}-files`, public: `${base}-public` }
}

/** The Postgres host in the project's DATABASE_URL, if it's a Neon one. */
export function neonHost(databaseUrl: string | undefined): string | null {
  if (!databaseUrl) return null
  try {
    const host = new URL(databaseUrl).hostname
    return /\.neon\.tech$/.test(host) && host.startsWith('ep-') ? host : null
  } catch {
    return null
  }
}

/** Keeps files whose name contains the search, ignoring case. */
export function matchesSearch(key: string, search: string): boolean {
  const s = search.trim().toLowerCase()
  return !s || key.toLowerCase().includes(s)
}
