import { readFile, writeFile } from 'fs/promises'
import { join } from 'path'

/** Adds a line to the project's .gitignore if it is not there yet. */
export async function ensureIgnored(dir: string, entry: string): Promise<void> {
  const file = join(dir, '.gitignore')
  const current = await readFile(file, 'utf-8').catch(() => '')
  if (current.split(/\r?\n/).some((l) => l.trim() === entry)) return
  const prefix = current && !current.endsWith('\n') ? '\n' : ''
  await writeFile(file, `${current}${prefix}${entry}\n`)
}
