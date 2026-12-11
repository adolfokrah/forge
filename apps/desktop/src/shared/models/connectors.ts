import type { ConnectorSecret } from '../connector-secrets'

// Connectors: services the site builds with (Neon database, storage, sign-in, and more).

/** A service the AI can build with (database, files, sign-in, a store), per project. */
export interface ConnectorInfo {
  id: string
  name: string
  publisher: string
  tagline: string
  category: string
  description: string
  canBuild: string[]
  tryAsking: string[]
  features: { icon: string; title: string; text: string }[]
  /** "What Forge can do in your account", in plain words. */
  actions: { text: string; mode: 'always' | 'asks' }[]
  links: { label: string; url: string }[]
  /** SVG as a data URL. */
  icon: string
  /** An account-level key (kept in the Keychain), e.g. a Neon API key. */
  account: {
    label: string
    help: string
    url: string
    placeholder?: string
    /** Works without a key; a key only raises the service's limits. */
    optional?: boolean
    /** The same key is also the site's key with this name, unless a separate one is saved. */
    siteSecret?: string
  } | null
  /** Keys the site itself needs, written to the project's .env.local. */
  secrets: ConnectorSecret[]
  requires: string[]
  needsServer: boolean
  /** Signs in with "Connect with <name>" (the service's own OAuth) instead of, or as well as, a key. */
  oauth: boolean
  /** Who connected through that sign-in, when the service says. */
  oauthAccount: string | null
  /** The site key Forge makes itself after signing in (Resend: RESEND_API_KEY), if any. */
  siteKeySecret: string | null
  /** Connected through that sign-in (not a pasted key). */
  signedIn: boolean
  /** State for the open project. */
  added: boolean
  accountConnected: boolean
  /** Keys still needed before building with it (optional ones aren't counted). */
  secretsMissing: string[]
  /** Every key not saved yet, optional ones included. */
  secretsUnset: string[]
}

/** The Database tab: off (no Neon), empty (Neon added, no database yet) or ready. */
export type DbStatus = { state: 'off' | 'empty' | 'ready' }

export interface DbTable {
  schema: string
  name: string
  /** Shown name ("Signed-up users" for Neon Auth's users). */
  label: string
  rows: number
}

export interface DbRows {
  columns: { name: string; type: string; masked: boolean }[]
  rows: Record<string, string | null>[]
  total: number
  page: number
  pageSize: number
}

/**
 * Neon file storage for a project: off (no Neon), no-account / no-database (Neon isn't
 * connected or has no database yet), unavailable (the project's Neon region has no
 * storage), not-set-up, or ready with its buckets.
 */
/**
 * File storage for a site. `moved`: the site's DATABASE_URL now points at a different Neon
 * project or branch than the one Forge set up; nothing happens there until the person agrees.
 */
export type StorageStatus =
  | { state: 'off' | 'no-account' | 'no-database' | 'unavailable' | 'not-set-up' | 'moved' }
  | { state: 'ready'; buckets: StorageBucket[] }

export interface StorageBucket {
  name: string
  /** Anyone can read its files (product photos); otherwise only the site can. */
  public: boolean
}

/**
 * Sign-in for the site's visitors (Neon Auth): off (no Neon), no-account / no-database,
 * unavailable (the project's Neon region can't run it), not-set-up, or ready.
 */
export type AuthStatus = {
  state: 'off' | 'no-account' | 'no-database' | 'unavailable' | 'not-set-up' | 'moved' | 'ready'
}

/** Someone who signed up to the site. */
export interface AuthUser {
  id: string
  name: string
  email: string
  verified: boolean
  created: string
}

export interface StorageFile {
  key: string
  size: number
  modified: string
  image: boolean
}

export interface StorageList {
  files: StorageFile[]
  /** Pass back to load the next page; null when there are no more. */
  cursor: string | null
}

/** How Forge signs in to a custom MCP server: the service's own sign-in, a key, or nothing. */
export type CustomMcpAuth = 'oauth' | 'bearer' | 'api_key' | 'none'

/** A remote MCP server the person added to a project themselves (Connectors tab). */
export interface CustomMcp {
  id: string
  name: string
  url: string
  auth: CustomMcpAuth
  /** The header the API key goes in (auth "api_key"), e.g. X-API-Key. */
  header: string | null
  /** Its key or sign-in is saved, so the AI can use it. */
  connected: boolean
  /** The tools it offered when it was added. */
  tools: string[]
}

/** The Add MCP server form. "auto": no sign-in, or the service's own when it asks for one. */
export interface CustomMcpInput {
  name: string
  url: string
  auth: CustomMcpAuth | 'auto'
  header?: string
  secret?: string
}
