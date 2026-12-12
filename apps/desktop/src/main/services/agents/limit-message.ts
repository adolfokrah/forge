import type { AgentId } from '@shared/models'
import { whenText } from '../usage/usage'

// What people see when their AI plan's usage limit stops a reply.

/** Words in an agent's error that mean the plan's limit was hit. */
export const LIMIT_WORDS = /usage limit|rate limit|limit reached|quota|out of (extra )?usage/i

/** What people see when their plan has no room left. */
export function limitMessage(agent: AgentId, until: string | null): string {
  const name = agent === 'claude' ? 'Claude' : agent === 'codex' ? 'ChatGPT' : 'DeepSeek'
  const other =
    agent === 'claude'
      ? 'a GPT or DeepSeek model'
      : agent === 'codex'
        ? 'a Claude or DeepSeek model'
        : 'a Claude or GPT model'
  return `You've reached your ${name} plan's usage limit, so nothing more can run right now. It resets ${until ? `at ${whenText(until)}` : 'soon'}. Switch to ${other} to keep going, or try again then.`
}
