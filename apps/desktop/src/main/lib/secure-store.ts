import { safeStorage } from 'electron'
import { getDb } from './db'

// Small secrets (account tokens and API keys) encrypted with the macOS Keychain
// (Electron safeStorage) and kept in Forge's database.

export function saveSecret(key: string, value: string): void {
  if (!safeStorage.isEncryptionAvailable()) throw new Error('This Mac cannot store keys securely.')
  getDb()
    .prepare(
      'INSERT INTO kv (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .run(key, safeStorage.encryptString(value).toString('base64'))
}

export function loadSecret(key: string): string | null {
  const row = getDb().prepare('SELECT value FROM kv WHERE key = ?').get(key) as
    { value: string } | undefined
  if (!row) return null
  try {
    return safeStorage.decryptString(Buffer.from(row.value, 'base64'))
  } catch {
    return null
  }
}

export function clearSecret(key: string): void {
  getDb().prepare('DELETE FROM kv WHERE key = ?').run(key)
}
