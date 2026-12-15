import type { AuthStatus, StorageStatus } from '@shared/models'

/** Storage's empty states: a title and why, for each state before it lists files. */
export const STORAGE_EMPTY: Record<Exclude<StorageStatus['state'], 'ready'>, [string, string]> = {
  off: ['No file storage', 'Add Neon in Connectors to keep photos and files.'],
  'no-account': ['Connect Neon first', 'Add your Neon API key in Connectors, then come back here.'],
  'no-database': [
    'No database yet',
    'File storage lives next to the site’s database. Ask Forge for something that saves data first, or ask it to add photo uploads.'
  ],
  unavailable: [
    'File storage isn’t available here yet',
    'Neon offers file storage in US East, Frankfurt and Singapore. This site’s Neon project is in another region, so it can’t keep files in Neon yet.'
  ],
  moved: [
    'Your database moved to another Neon project',
    'This site’s DATABASE_URL now points at a different Neon project or branch than the one Forge set up. Forge won’t touch that project until you say so.'
  ],
  'not-set-up': [
    'Keep photos and files in Neon',
    'Forge creates two places for files in your Neon project: one only your site can read, and one for files everyone can see, like product photos.'
  ]
}

/** Accounts' empty states: a title and why, for each state before sign-in is ready. */
export const ACCOUNTS_EMPTY: Record<Exclude<AuthStatus['state'], 'ready'>, [string, string]> = {
  off: ['No accounts', 'Add Neon in Connectors to let people sign up and sign in.'],
  'no-account': ['Connect Neon first', 'Add your Neon API key in Connectors, then come back here.'],
  'no-database': [
    'No database yet',
    'Accounts live in the site’s database. Ask Forge for something that saves data first, or ask it to add sign-in.'
  ],
  unavailable: [
    'Sign-in isn’t available here',
    'Neon’s sign-in runs on Neon projects hosted on AWS. This site’s Neon project is hosted elsewhere, so it can’t use it.'
  ],
  moved: [
    'Your database moved to another Neon project',
    'This site’s DATABASE_URL now points at a different Neon project or branch than the one Forge set up. Forge won’t touch that project until you say so.'
  ],
  'not-set-up': [
    'Let people sign up and sign in',
    'Forge switches on Neon’s sign-in for this site. Accounts are kept in your Neon database, and each person only sees their own data.'
  ]
}
