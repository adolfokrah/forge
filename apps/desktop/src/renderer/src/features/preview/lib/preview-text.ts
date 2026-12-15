import type { RunApproval } from '@shared/models'

/** The note after picked parts are attached to the message. */
export function pickedNote(count: number): string {
  return count === 1
    ? 'Added to your message. Now say what to change.'
    : `Added ${count} parts to your message. Now say what to change.`
}

/** A hint the address field shows in place of the address: the mode's, or a passing note. */
export function addressHint(
  picking: boolean,
  drawing: boolean,
  note: string | null
): string | null {
  return picking
    ? 'Click the parts you want to change · click one again to unselect it'
    : drawing
      ? 'Draw on the page, then attach it to your message · Esc to cancel'
      : note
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

/** The Select toolbar's count, or how to start. */
export function pickCountText(count: number): string {
  return count
    ? `${count} selected · click one again to unselect it`
    : 'Click the parts you want to change'
}

/** The commands a run approval would allow, one line each. */
export function approvalLines(approval: RunApproval): string[] {
  return [
    ...(approval.install ? [`Install: ${approval.install}`] : []),
    ...(approval.start ? [`Start: ${approval.start}`] : []),
    ...Object.entries(approval.scripts).map(([name, command]) => `Script "${name}": ${command}`)
  ]
}
