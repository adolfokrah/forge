import type { RunApproval } from '@shared/models'

/** The note after picked parts are attached to the message. */
export function pickedNote(count: number): string {
  return count === 1
    ? 'Added to your message. Now say what to change.'
    : `Added ${count} parts to your message. Now say what to change.`
}

/** The address field's two parts: the site's host name, then the page's path. */
export function addressParts(url: string | null, path: string): { host: string; path: string } {
  return { host: hostOf(url), path: path.startsWith('/') ? path : `/${path}` }
}

/** A URL's host name, or '' when there is none. */
function hostOf(url: string | null): string {
  try {
    return url ? new URL(url).hostname : ''
  } catch {
    return ''
  }
}

/** The Annotate bar's count of notes, or how to start. */
export function pickCountText(count: number): string {
  return count
    ? `${count === 1 ? '1 note' : `${count} notes`} · click a mark to edit it`
    : 'Click anything on the page to add a note'
}

/** The commands a run approval would allow, one line each. */
export function approvalLines(approval: RunApproval): string[] {
  return [
    ...(approval.install ? [`Install: ${approval.install}`] : []),
    ...(approval.start ? [`Start: ${approval.start}`] : []),
    ...(approval.phone ? [`Mobile app: ${approval.phone}`] : []),
    ...Object.entries(approval.also).map(([name, command]) => `${name}: ${command}`),
    ...Object.entries(approval.scripts).map(([name, command]) => `Script "${name}": ${command}`)
  ]
}

/** An address's host ("pay.stripe.com"), or the address itself when it can't be read. */
export function hostOrUrl(url: string): string {
  try {
    return new URL(url).host || url
  } catch {
    return url
  }
}
