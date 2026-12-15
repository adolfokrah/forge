import { stepIcon } from './steps'

/** A permission card's heading, from what the AI wants to do (its step label). */
export function permissionHeading(title: string): string {
  const kind = stepIcon(title)
  if (kind === 'terminal') return 'The AI wants to run a command'
  if (kind === 'globe') return 'The AI wants to open a web page'
  if (/^(created|updated)\b/i.test(title)) return 'The AI wants to change a file'
  return 'The AI needs your OK'
}
