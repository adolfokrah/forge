/** Where the "is this name free?" check is up to. */
export type Check = { state: 'idle' | 'checking' } | { state: 'ok' | 'bad'; reason: string | null }
