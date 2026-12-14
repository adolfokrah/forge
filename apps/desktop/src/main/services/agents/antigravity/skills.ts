import { cp, mkdir, mkdtemp, readdir, readFile, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'

export interface StagedSkill {
  name: string
  description: string
  /** Absolute path to the staged SKILL.md. */
  path: string
}

export interface StagedSkills {
  /** A workspace root Antigravity is given with --add-dir. */
  dir: string
  skills: StagedSkill[]
}

/**
 * Copies Forge's, the connectors' and the project's skills into the layout
 * Antigravity discovers (`.agents/skills`), in a throwaway workspace root.
 * The agent also gets their names and absolute paths in its system prompt.
 */
export async function stageSkills(roots: readonly string[]): Promise<StagedSkills | null> {
  const present = [...new Set(roots.filter(Boolean))]
  if (!present.length) return null
  const dir = await mkdtemp(join(tmpdir(), 'forge-agy-skills-'))
  const skillsDir = join(dir, '.agents', 'skills')
  await mkdir(skillsDir, { recursive: true })
  const seen = new Set<string>()
  const skills: StagedSkill[] = []
  for (const root of present) {
    const entries = await readdir(root, { withFileTypes: true }).catch(() => [])
    for (const entry of entries) {
      if (!entry.isDirectory() || seen.has(entry.name)) continue
      const source = join(root, entry.name)
      const text = await readFile(join(source, 'SKILL.md'), 'utf-8').catch(() => null)
      if (!text) continue
      seen.add(entry.name)
      const target = join(skillsDir, entry.name)
      await cp(source, target, { recursive: true, force: true })
      const description =
        text
          .match(/^---[\s\S]*?^description:\s*(.+)$/m)?.[1]
          ?.replace(/^['"]|['"]$/g, '')
          .trim() ?? ''
      skills.push({ name: entry.name, description, path: join(target, 'SKILL.md') })
    }
  }
  if (!skills.length) {
    await rm(dir, { recursive: true, force: true })
    return null
  }
  return { dir, skills }
}

/** The system-prompt section that tells the agent which skills exist and where. */
export function skillsNote(staged: StagedSkills): string {
  const lines = staged.skills.map(
    (s) => `- ${s.name}${s.description ? `: ${s.description}` : ''} (${s.path})`
  )
  return [
    '',
    '## Forge skills',
    `These skills are in ${staged.dir}/.agents/skills. When a request matches one, read its SKILL.md before acting:`,
    ...lines,
    ''
  ].join('\n')
}
