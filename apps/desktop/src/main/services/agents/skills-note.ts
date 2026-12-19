import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

export interface ListedSkill {
  name: string
  description: string
  /** Absolute path to its SKILL.md. */
  path: string
}

/** The skills under each root (`<root>/<name>/SKILL.md`), first one of a name wins. */
export async function listSkills(roots: readonly string[]): Promise<ListedSkill[]> {
  const seen = new Set<string>()
  const skills: ListedSkill[] = []
  for (const root of new Set(roots.filter(Boolean))) {
    const entries = await readdir(root, { withFileTypes: true }).catch(() => [])
    for (const entry of entries) {
      if (!entry.isDirectory() || seen.has(entry.name)) continue
      const path = join(root, entry.name, 'SKILL.md')
      const text = await readFile(path, 'utf-8').catch(() => null)
      if (!text) continue
      seen.add(entry.name)
      const description =
        text
          .match(/^---[\s\S]*?^description:\s*(.+)$/m)?.[1]
          ?.replace(/^['"]|['"]$/g, '')
          .trim() ?? ''
      skills.push({ name: entry.name, description, path })
    }
  }
  return skills
}

/**
 * The instructions section naming the connectors', the project's and other extra skills
 * where they are, for agents that only find skills in their own folders (Grok, Muse).
 */
export async function skillsListNote(roots: readonly string[]): Promise<string> {
  const skills = await listSkills(roots)
  if (!skills.length) return ''
  return [
    '',
    '## More skills',
    'When a request matches one of these, read its SKILL.md in full before acting:',
    ...skills.map(
      (s) => `- **${s.name}**${s.description ? `: ${s.description}` : ''} File: \`${s.path}\``
    ),
    ''
  ].join('\n')
}
