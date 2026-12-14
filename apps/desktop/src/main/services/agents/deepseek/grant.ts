import { readFile } from 'fs/promises'
import { join } from 'path'
import { DSH_HOME } from './launch'

export interface DeepSeekGrant {
  token: string
  issuer: string
}

/** The DeepSeek account grant Forge's harness home holds (never logged). */
export async function deepseekGrant(home = DSH_HOME): Promise<DeepSeekGrant | null> {
  const text = await readFile(join(home, '.credentials.yaml'), 'utf-8').catch(() => null)
  if (!text) return null
  const lines = text.split(/\r?\n/)
  const start = lines.findIndex((l) => /^\s{2}deepseek-account-platform\/default:\s*$/.test(l))
  if (start < 0) return null
  let token: string | null = null
  let issuer = 'https://platform.deepseek.com'
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i]
    if (/^\S/.test(line) || /^ {2}\S/.test(line)) break
    const t = line.match(/^\s+token:\s*['"]?([^'"\s]+?)['"]?\s*$/)
    if (t) token = t[1]
    const j = line.match(/^\s+issuer:\s*['"]?([^'"\s]+?)['"]?\s*$/)
    if (j) issuer = j[1]
  }
  return token ? { token, issuer } : null
}
