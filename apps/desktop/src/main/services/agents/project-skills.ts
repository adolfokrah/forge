import { mkdtempSync, rmSync } from 'fs'
import { mkdir, readdir, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { formatSkill, listSkills } from '../settings/project-settings'
import { readProjectDir, readProjectFile } from '../files/safe-write'

// The person's own skills for a project (Settings → Skills, kept in .claude/skills).
// Claude runs without the project's own settings (a cloned repo could grant itself
// tools or hooks there), so these reach it as a plugin folder Forge builds for the run:
// a fresh copy with only each skill's name, description and instructions. Front-matter
// such as allowed-tools or hooks is dropped, and links are never followed.

const PREFIX = 'forge-skills-'
const SKILLS = '.claude/skills'
const MAX_FILE = 256 * 1024
const MAX_TOTAL = 2 * 1024 * 1024

export interface ProjectSkills {
  /** The plugin folder, for Claude's --plugin-dir. */
  dir: string
  /** Its skills folder, for Codex's extra skill roots. */
  skillsRoot: string
  remove: () => void
}

/** Copies the project's skills into a new plugin folder, or null when it has none. */
export async function copyProjectSkills(project: string): Promise<ProjectSkills | null> {
  const skills = await listSkills(project).catch(() => [])
  if (!skills.length) return null
  const dir = mkdtempSync(join(tmpdir(), PREFIX))
  let removed = false
  const remove = (): void => {
    if (removed) return
    removed = true
    rmSync(dir, { recursive: true, force: true })
  }
  try {
    await mkdir(join(dir, '.claude-plugin'))
    await writeFile(
      join(dir, '.claude-plugin', 'plugin.json'),
      JSON.stringify({
        name: 'project',
        version: '1.0.0',
        description: "This project's own skills, added in Forge's Settings."
      })
    )
    let total = 0
    for (const skill of skills) {
      const out = join(dir, 'skills', skill.slug)
      await mkdir(out, { recursive: true })
      // Rewritten from what was parsed: name, description and the instructions only.
      await writeFile(join(out, 'SKILL.md'), formatSkill(skill), { mode: 0o600 })
      // Notes and examples kept beside SKILL.md: plain text files only, never links.
      for (const e of await readProjectDir(project, `${SKILLS}/${skill.slug}`)) {
        if (!e.isFile() || e.name === 'SKILL.md' || !/^[\w][\w.-]{0,99}$/.test(e.name)) continue
        const text = await readProjectFile(project, `${SKILLS}/${skill.slug}/${e.name}`)
        if (text === null || text.includes('\0')) continue
        const size = Buffer.byteLength(text)
        if (size > MAX_FILE || total + size > MAX_TOTAL) continue
        total += size
        await writeFile(join(out, e.name), text, { mode: 0o600 })
      }
    }
  } catch (e) {
    remove()
    throw e
  }
  return { dir, skillsRoot: join(dir, 'skills'), remove }
}

/** Removes folders left by runs that didn't finish (Forge quit or crashed). */
export async function cleanupProjectSkills(): Promise<void> {
  for (const name of await readdir(tmpdir()).catch(() => [] as string[]))
    if (name.startsWith(PREFIX))
      await rm(join(tmpdir(), name), { recursive: true, force: true }).catch(() => null)
}
