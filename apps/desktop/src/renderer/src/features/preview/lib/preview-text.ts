import type { RunApproval } from '@shared/models'

/** The note after picked parts are attached to the message. */
export function pickedNote(count: number): string {
  return count === 1
    ? 'Added to your message. Now say what to change.'
    : `Added ${count} parts to your message. Now say what to change.`
}

/** What the address bar says: the current mode's hint, a passing note, or the default. */
export function addressText(picking: boolean, drawing: boolean, note: string | null): string {
  return picking
    ? 'Click the parts you want to change · click one again to unselect it'
    : drawing
      ? 'Draw on the page, then attach it to your message · Esc to cancel'
      : (note ?? 'Preview · only you can see this')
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
