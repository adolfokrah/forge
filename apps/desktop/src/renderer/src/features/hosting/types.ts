/** Where the "is this name free?" check is up to. */
export type Check = { state: 'idle' | 'checking' } | { state: 'ok' | 'bad'; reason: string | null }

/** Where the site menu opens, under its button. */
export type MenuPosition = { top: number; right: number }
