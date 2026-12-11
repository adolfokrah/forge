import { whenText } from '../usage/usage'

// What people see when their AI plan's usage limit stops a reply.

/** Words in an agent's error that mean the plan's limit was hit. */
export const LIMIT_WORDS = /usage limit|rate limit|limit reached|quota|out of (extra )?usage/i

/** What people see when their plan has no room left. */
export function limitMessage(agent: 'claude' | 'codex', until: string | null): string {
  const name = agent === 'claude' ? 'Claude' : 'ChatGPT'
  const other = agent === 'claude' ? 'a GPT model' : 'a Claude model'
  return `You've reached your ${name} plan's usage limit, so nothing more can run right now. It resets ${until ? `at ${whenText(until)}` : 'soon'}. Switch to ${other} to keep going, or try again then.`
}
