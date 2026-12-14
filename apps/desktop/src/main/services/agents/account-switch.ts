import type { AgentId, AgentStatus } from '@shared/models'
import { getDb } from '../../lib/db'
import { clearAgentSessions } from '../chats/store'
import { clearAgentUsage } from '../usage/usage'

/** Forgets what the previous account left behind: chat session pointers and cached limits. */
export function forgetAgentAccount(agent: AgentId): void {
  clearAgentSessions(agent)
  clearAgentUsage(agent)
}

const CLAUDE_ACCOUNT_KEY = 'agent-account:claude'

/**
 * Notices a Claude account change made outside Forge (for example with `claude /login`).
 * On the first sighting, any existing usage cache is dropped once: it may belong to an
 * account Forge saw before this check existed. Chat sessions are kept then, since they
 * may still belong to the same account.
 */
export function noteClaudeAccount(agent: AgentStatus | undefined): void {
  if (agent?.id !== 'claude' || !agent.installed || agent.loggedIn !== true || !agent.account)
    return
  const account = agent.account.trim().toLowerCase()
  if (!account) return
  try {
    const db = getDb()
    const row = db.prepare('SELECT value FROM kv WHERE key = ?').get(CLAUDE_ACCOUNT_KEY) as
      { value: string } | undefined
    const previous = row?.value ?? null
    if (previous === account) return
    if (previous) forgetAgentAccount('claude')
    else clearAgentUsage('claude')
    db.prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    ).run(CLAUDE_ACCOUNT_KEY, account)
  } catch {
    // The database may not be open yet; a later detection will notice the account.
  }
}
