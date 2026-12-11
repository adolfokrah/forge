import { listSkills, readNotes } from '../settings/project-settings'
import { readProjectFile } from '../files/safe-write'

// What a turn reads from the project itself: its skills (run as "/name") and its notes.

/**
 * "/brand-voice make the hero friendlier" runs the project's brand-voice skill.
 * Spelled out for the AI so it works the same for Claude and Codex.
 */
export async function withSkill(projectDir: string, text: string): Promise<string> {
  const m = text.match(/^\/([a-z0-9][a-z0-9-]{0,39})(?:\s+([\s\S]*))?$/)
  if (!m) return text
  const skills = await listSkills(projectDir)
  if (!skills.some((s) => s.slug === m[1])) return text
  return [
    `Use the project's "${m[1]}" skill for this request.`,
    `Its instructions are in .claude/skills/${m[1]}/SKILL.md: read that file first and follow it.`,
    '',
    m[2]?.trim() || 'Apply the skill to the current site.'
  ].join('\n')
}

const NOTES_LIMIT = 20_000

/** The project's AI notes (AGENTS.md, and CLAUDE.md beyond its import line) for Claude. */
export async function projectNotes(dir: string): Promise<string> {
  const notes = await readNotes(dir).catch(() => '')
  const claude = ((await readProjectFile(dir, 'CLAUDE.md').catch(() => null)) ?? '')
    .replace(/^@AGENTS\.md\s*$/m, '')
    .trim()
  const text = [notes, claude].filter(Boolean).join('\n\n').slice(0, NOTES_LIMIT)
  return text ? `\n\nProject notes (AGENTS.md / CLAUDE.md in the project):\n${text}` : ''
}
