import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'fs'
import { dirname } from 'path'

// One SQLite database for Forge's own data, using Node's built-in sqlite
// (no native module to rebuild for Electron). Schema changes go in MIGRATIONS,
// in order; never edit one that has shipped.

const MIGRATIONS: string[] = [
  `CREATE TABLE chats (
     id          TEXT PRIMARY KEY,
     project_id  TEXT NOT NULL,
     title       TEXT NOT NULL,
     sessions    TEXT NOT NULL DEFAULT '{}',
     created_at  TEXT NOT NULL,
     updated_at  TEXT NOT NULL
   );
   CREATE INDEX chats_by_project ON chats (project_id, updated_at DESC);
   CREATE TABLE messages (
     chat_id  TEXT NOT NULL REFERENCES chats (id) ON DELETE CASCADE,
     seq      INTEGER NOT NULL,
     data     TEXT NOT NULL,
     PRIMARY KEY (chat_id, seq)
   );`,
  // What was attached to each chat. The files themselves live in the project's
  // .forge/attachments folder; rows point to them by project-relative path.
  `CREATE TABLE attachments (
     id          TEXT PRIMARY KEY,
     chat_id     TEXT NOT NULL REFERENCES chats (id) ON DELETE CASCADE,
     kind        TEXT NOT NULL CHECK (kind IN ('file', 'link')),
     name        TEXT,
     mime        TEXT,
     url         TEXT,
     path        TEXT,
     created_at  TEXT NOT NULL
   );
   CREATE INDEX attachments_by_chat ON attachments (chat_id, created_at);`,
  // Small app-wide values, e.g. the last known plan usage per AI.
  `CREATE TABLE kv (
     key    TEXT PRIMARY KEY,
     value  TEXT NOT NULL
   );`,
  // Per AI, how many of a chat's messages it has seen, so switching models catches it up.
  `ALTER TABLE chats ADD COLUMN seen TEXT NOT NULL DEFAULT '{}';`,
  // Each chat's own model, thinking level and permission level (ChatPrefs).
  `ALTER TABLE chats ADD COLUMN prefs TEXT NOT NULL DEFAULT '{}';`
]

let db: DatabaseSync | null = null

export function openDb(file: string): DatabaseSync {
  if (db) return db
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  db = new DatabaseSync(file)
  // WAL survives crashes well and lets reads run during writes.
  db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 3000;')
  migrate(db)
  recoverInterrupted(db)
  return db
}

export function getDb(): DatabaseSync {
  if (!db) throw new Error('Database is not open yet.')
  return db
}

export function closeDb(): void {
  db?.close()
  db = null
}

/**
 * A turn's "working" status lives only while Forge runs it. After a quit or crash
 * the row would keep the chat busy forever, so an interrupted turn is marked failed
 * once, when the database opens.
 */
export function recoverInterrupted(d: DatabaseSync): void {
  const rows = d.prepare(`SELECT chat_id, seq, data FROM messages`).all() as {
    chat_id: string
    seq: number
    data: string
  }[]
  const waiting = rows.filter((row) => {
    try {
      const data = JSON.parse(row.data) as { role?: string; status?: string }
      return data.role === 'assistant' && data.status === 'working'
    } catch {
      return false
    }
  })
  if (!waiting.length) return
  const update = d.prepare('UPDATE messages SET data = ? WHERE chat_id = ? AND seq = ?')
  transaction(d, () => {
    for (const row of waiting) {
      const data = JSON.parse(row.data) as Record<string, unknown>
      update.run(
        JSON.stringify({
          ...data,
          status: 'failed',
          error: 'Forge closed before this finished.'
        }),
        row.chat_id,
        row.seq
      )
    }
  })
}

function migrate(d: DatabaseSync): void {
  const { user_version: version } = d.prepare('PRAGMA user_version').get() as {
    user_version: number
  }
  for (let i = version; i < MIGRATIONS.length; i++) {
    transaction(d, () => {
      d.exec(MIGRATIONS[i])
      d.exec(`PRAGMA user_version = ${i + 1}`)
    })
  }
}

export function transaction<T>(d: DatabaseSync, fn: () => T): T {
  d.exec('BEGIN')
  try {
    const out = fn()
    d.exec('COMMIT')
    return out
  } catch (e) {
    d.exec('ROLLBACK')
    throw e
  }
}
