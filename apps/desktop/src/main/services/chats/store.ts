import { randomUUID } from 'crypto'
import type { AgentId, Chat, ChatSummary } from '@shared/models'
import { getDb, transaction } from '../../lib/db'

// Chat history lives in SQLite (~/Forge/forge.db). Messages are stored as JSON,
// one row each, in order; the UI owns their shape.

interface ChatRow {
  id: string
  project_id: string
  title: string
  sessions: string
  /** Per AI, how many messages it has seen (see agents/recap.ts). */
  seen: string
  created_at: string
  updated_at: string
}

const toSummary = (r: ChatRow): ChatSummary => ({
  id: r.id,
  title: r.title,
  createdAt: r.created_at,
  updatedAt: r.updated_at
})

function row(projectId: string, id: string): ChatRow {
  const r = getDb()
    .prepare('SELECT * FROM chats WHERE id = ? AND project_id = ?')
    .get(id, projectId) as ChatRow | undefined
  if (!r) throw new Error('That chat no longer exists.')
  return r
}

export function listChats(projectId: string): ChatSummary[] {
  const rows = getDb()
    .prepare('SELECT * FROM chats WHERE project_id = ? ORDER BY updated_at DESC')
    .all(projectId) as unknown as ChatRow[]
  return rows.map(toSummary)
}

export function getChat(projectId: string, id: string): Chat {
  const r = row(projectId, id)
  const messages = (
    getDb().prepare('SELECT data FROM messages WHERE chat_id = ? ORDER BY seq').all(id) as {
      data: string
    }[]
  ).map((m) => JSON.parse(m.data) as unknown)
  return { ...toSummary(r), sessions: JSON.parse(r.sessions), messages }
}

export function createChat(projectId: string): Chat {
  const now = new Date().toISOString()
  const chat: Chat = {
    id: randomUUID(),
    title: 'New chat',
    createdAt: now,
    updatedAt: now,
    sessions: {},
    messages: []
  }
  getDb()
    .prepare(
      'INSERT INTO chats (id, project_id, title, sessions, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(chat.id, projectId, chat.title, '{}', now, now)
  return chat
}

/** First words of the first message become the title. */
export function titleFrom(messages: unknown[]): string | null {
  const first = messages.find(
    (m): m is { role: 'user'; text: string } =>
      typeof m === 'object' && m !== null && (m as { role?: unknown }).role === 'user'
  )
  if (!first?.text) return null
  const t = first.text.replace(/\s+/g, ' ').trim()
  return t.length > 60 ? `${t.slice(0, 57)}…` : t
}

/** Replaces the chat's messages in one transaction, so a crash never leaves half a chat. */
export function saveMessages(projectId: string, id: string, messages: unknown[]): ChatSummary {
  const d = getDb()
  const current = row(projectId, id)
  const title = titleFrom(messages) ?? current.title
  const now = new Date().toISOString()
  transaction(d, () => {
    d.prepare('DELETE FROM messages WHERE chat_id = ?').run(id)
    const insert = d.prepare('INSERT INTO messages (chat_id, seq, data) VALUES (?, ?, ?)')
    messages.forEach((m, i) => insert.run(id, i, JSON.stringify(m)))
    d.prepare('UPDATE chats SET title = ?, updated_at = ? WHERE id = ?').run(title, now, id)
  })
  return { id, title, createdAt: current.created_at, updatedAt: now }
}

export function setChatSession(
  projectId: string,
  id: string,
  agent: AgentId,
  sessionId: string
): void {
  const sessions = { ...JSON.parse(row(projectId, id).sessions), [agent]: sessionId }
  getDb().prepare('UPDATE chats SET sessions = ? WHERE id = ?').run(JSON.stringify(sessions), id)
}

/** Removes one AI's saved conversation pointers (all chats) when its account changes. */
export function clearAgentSessions(agent: AgentId): void {
  const d = getDb()
  const rows = d.prepare('SELECT id, sessions, seen FROM chats').all() as Pick<
    ChatRow,
    'id' | 'sessions' | 'seen'
  >[]
  const update = d.prepare('UPDATE chats SET sessions = ?, seen = ? WHERE id = ?')
  transaction(d, () => {
    for (const r of rows) {
      const sessions = JSON.parse(r.sessions || '{}') as Record<string, string>
      const seen = JSON.parse(r.seen || '{}') as Record<string, number>
      if (!(agent in sessions) && !(agent in seen)) continue
      delete sessions[agent]
      delete seen[agent]
      update.run(JSON.stringify(sessions), JSON.stringify(seen), r.id)
    }
  })
}

export function deleteChat(projectId: string, id: string): void {
  row(projectId, id)
  getDb().prepare('DELETE FROM chats WHERE id = ?').run(id)
}

/** Forgets a project's chats (attachments rows go with them). */
export function deleteProjectChats(projectId: string): void {
  getDb().prepare('DELETE FROM chats WHERE project_id = ?').run(projectId)
}

/** Per AI, how many of the chat's messages it has seen. */
export function chatSeen(projectId: string, id: string): Partial<Record<AgentId, number>> {
  return JSON.parse(row(projectId, id).seen || '{}')
}

export function setChatSeen(projectId: string, id: string, agent: AgentId, count: number): void {
  const seen = { ...chatSeen(projectId, id), [agent]: count }
  getDb().prepare('UPDATE chats SET seen = ? WHERE id = ?').run(JSON.stringify(seen), id)
}
