import { readProjectFile, writeProjectFile } from '../files/safe-write'

/** Adds a line to the project's .gitignore if it is not there yet (never through a link). */
export async function ensureIgnored(dir: string, entry: string): Promise<void> {
  const current = (await readProjectFile(dir, '.gitignore')) ?? ''
  if (current.split(/\r?\n/).some((l) => l.trim() === entry)) return
  const prefix = current && !current.endsWith('\n') ? '\n' : ''
  await writeProjectFile(dir, '.gitignore', `${current}${prefix}${entry}\n`)
}
