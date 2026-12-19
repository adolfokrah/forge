import { randomUUID } from 'crypto'
import type { AgentId, Chat, ChatPrefs, ChatSummary } from '@shared/models'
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
  /** The chat's own choices (ChatPrefs), as JSON. */
  prefs: string
  created_at: string
  updated_at: string
}

const toSummary = (r: ChatRow, model: string | null): ChatSummary => ({
  id: r.id,
  title: r.title,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  model,
  prefs: readPrefs(r.prefs)
})

/** Only the choices Forge knows, so a damaged row can't send anything odd to an AI. */
export function readPrefs(json: string | undefined): ChatPrefs {
  let raw: Record<string, unknown> = {}
  try {
    raw = JSON.parse(json || '{}') as Record<string, unknown>
  } catch {
    // An unreadable row starts from the defaults.
  }
  const prefs: ChatPrefs = {}
  if (typeof raw.model === 'string' && raw.model) prefs.model = raw.model
  if (raw.effort === 'low' || raw.effort === 'medium' || raw.effort === 'high')
    prefs.effort = raw.effort
  if (raw.permissions === 'ask' || raw.permissions === 'auto' || raw.permissions === 'skip')
    prefs.permissions = raw.permissions
  return prefs
}

/** The model of the latest reply that names one. */
export function lastModel(messages: unknown[]): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i] as { role?: unknown; model?: unknown } | null
    if (m?.role === 'assistant' && typeof m.model === 'string' && m.model) return m.model
  }
  return null
}

function row(projectId: string, id: string): ChatRow {
  const r = getDb()
    .prepare('SELECT * FROM chats WHERE id = ? AND project_id = ?')
    .get(id, projectId) as ChatRow | undefined
  if (!r) throw new Error('That chat no longer exists.')
  return r
}

export function listChats(projectId: string): ChatSummary[] {
  // Each chat with the model of its latest reply, read from the saved messages.
  const rows = getDb()
    .prepare(
      `SELECT c.*, (
         SELECT json_extract(m.data, '$.model') FROM messages m
         WHERE m.chat_id = c.id
           AND json_extract(m.data, '$.role') = 'assistant'
           AND json_extract(m.data, '$.model') IS NOT NULL
         ORDER BY m.seq DESC LIMIT 1
       ) AS model
       FROM chats c WHERE c.project_id = ? ORDER BY c.updated_at DESC`
    )
    .all(projectId) as unknown as (ChatRow & { model: unknown })[]
  return rows.map((r) => toSummary(r, typeof r.model === 'string' ? r.model : null))
}

export function getChat(projectId: string, id: string): Chat {
  const r = row(projectId, id)
  const messages = (
    getDb().prepare('SELECT data FROM messages WHERE chat_id = ? ORDER BY seq').all(id) as {
      data: string
    }[]
  ).map((m) => JSON.parse(m.data) as unknown)
  return { ...toSummary(r, lastModel(messages)), sessions: JSON.parse(r.sessions), messages }
}

/** A new chat, starting with the choices it's given (the last ones picked). */
export function createChat(projectId: string, prefs: ChatPrefs = {}): Chat {
  const now = new Date().toISOString()
  const chat: Chat = {
    id: randomUUID(),
    title: 'New chat',
    createdAt: now,
    updatedAt: now,
    model: null,
    prefs: readPrefs(JSON.stringify(prefs)),
    sessions: {},
    messages: []
  }
  getDb()
    .prepare(
      'INSERT INTO chats (id, project_id, title, sessions, prefs, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    )
    .run(chat.id, projectId, chat.title, '{}', JSON.stringify(chat.prefs), now, now)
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
  return {
    id,
    title,
    createdAt: current.created_at,
    updatedAt: now,
    model: lastModel(messages),
    prefs: readPrefs(current.prefs)
  }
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

/** A chat's own choices. */
export function getChatPrefs(projectId: string, id: string): ChatPrefs {
  return readPrefs(row(projectId, id).prefs)
}

/** Changes some of a chat's choices, keeping the rest; returns them all. */
export function updateChatPrefs(projectId: string, id: string, patch: ChatPrefs): ChatPrefs {
  const prefs = readPrefs(JSON.stringify({ ...getChatPrefs(projectId, id), ...patch }))
  getDb().prepare('UPDATE chats SET prefs = ? WHERE id = ?').run(JSON.stringify(prefs), id)
  return prefs
}
