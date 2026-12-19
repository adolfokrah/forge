import type { AgentId } from '@shared/models'
import { whenText } from '../usage/usage'

// What people see when their AI plan's usage limit stops a reply.

/** Words in an agent's error that mean the plan's limit was hit. */
export const LIMIT_WORDS = /usage limit|rate limit|limit reached|quota|out of (extra )?usage/i

/** The plan's name, as people know it. */
const PLAN: Record<AgentId, string> = {
  claude: 'Claude',
  codex: 'ChatGPT',
  deepseek: 'DeepSeek',
  antigravity: 'Gemini',
  grok: 'Grok',
  muse: 'Muse'
}

/** The model family in the picker, in the picker's order. */
const FAMILY: Record<AgentId, string> = {
  claude: 'Claude',
  codex: 'GPT',
  deepseek: 'DeepSeek',
  antigravity: 'Gemini',
  grok: 'Grok',
  muse: 'Muse'
}

/** "Claude, GPT or Gemini": every family but the one that is blocked. */
export function otherFamilies(agent: AgentId): string {
  const names = (Object.keys(FAMILY) as AgentId[]).filter((a) => a !== agent).map((a) => FAMILY[a])
  return `${names.slice(0, -1).join(', ')} or ${names.at(-1)}`
}

/** What people see when their plan has no room left. */
export function limitMessage(agent: AgentId, until: string | null): string {
  return `You've reached your ${PLAN[agent]} plan's usage limit, so nothing more can run right now. It resets ${until ? `at ${whenText(until)}` : 'soon'}. Switch to a ${otherFamilies(agent)} model to keep going, or try again then.`
}
