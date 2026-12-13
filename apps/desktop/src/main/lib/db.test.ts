import { mkdtempSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { closeDb, getDb, openDb, recoverInterrupted } from './db'

describe('recovering an interrupted turn', () => {
  it('marks a working assistant message as failed', () => {
    openDb(join(mkdtempSync(join(tmpdir(), 'forge-db-')), 'forge.db'))
    const d = getDb()
    d.prepare(
      'INSERT INTO chats (id, project_id, title, created_at, updated_at) VALUES (?,?,?,?,?)'
    ).run('c1', 'p1', 'Chat', '2026-01-01', '2026-01-01')
    d.prepare('INSERT INTO messages (chat_id, seq, data) VALUES (?,?,?)').run(
      'c1',
      0,
      JSON.stringify({ role: 'assistant', parts: [], status: 'working' })
    )
    recoverInterrupted(d)
    const data = JSON.parse(
      (
        d.prepare('SELECT data FROM messages WHERE chat_id = ? AND seq = ?').get('c1', 0) as {
          data: string
        }
      ).data
    )
    expect(data.status).toBe('failed')
    expect(data.error).toContain('closed')
    closeDb()
  })
})
