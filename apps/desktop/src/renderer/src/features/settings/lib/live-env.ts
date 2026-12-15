import type { LiveEnvState } from '@shared/models'

/** Where a secret stands against the live site: its word, its dot and what it means. */
export const LIVE_LOOK: Record<
  LiveEnvState,
  { label: string; tone: 'ok' | 'warn' | 'off' | 'gone'; hint: string }
> = {
  live: { label: 'Live', tone: 'ok', hint: 'The live site has this value.' },
  changed: {
    label: 'Changed',
    tone: 'warn',
    hint: 'The live site has an older value. Publish to update it.'
  },
  unpublished: {
    label: 'Not published',
    tone: 'off',
    hint: 'Only on this computer so far. Publish to use it.'
  },
  removed: {
    label: 'Still live',
    tone: 'gone',
    hint: 'Gone from here, but the live site still has it. Publishing again removes it.'
  },
  unused: {
    label: 'Not used',
    tone: 'off',
    hint: 'This site has no server code, so nothing reads it. Only VITE_ values reach the page.'
  }
}

/** A date and time the live site was published, in the person's own format. */
export const publishedWhen = (iso: string | null): string =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : ''
