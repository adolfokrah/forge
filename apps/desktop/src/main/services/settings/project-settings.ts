import {
  mkdirInProject,
  readProjectDir,
  readProjectFile,
  removeFromProject,
  writeProjectFile
} from '../files/safe-write'
import type { EnvVar, ProjectSettings, Skill } from '@shared/models'
import { ensureIgnored } from '../projects/gitignore'

// Per-project settings, stored where the tools already look for them:
//   secrets     .env.local                     (git-ignored, read by Vite and the agent)
//   skills      .claude/skills/<slug>/SKILL.md (copied into each AI run: agents/project-skills.ts)
//   AI notes    AGENTS.md, with CLAUDE.md importing it, so Claude and Codex share them

export const ENV_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/
export const SKILL_SLUG = /^[a-z0-9][a-z0-9-]{0,39}$/

/* ---------- .env.local ---------- */

export function parseEnv(text: string): EnvVar[] {
  const vars: EnvVar[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!m) continue
    let value = m[2].trim()
    // One pass, so it undoes exactly what formatEnv writes (\\ \" \n); other escapes stay as written.
    if (/^".*"$/.test(value))
      value = value.slice(1, -1).replace(/\\([\\"n])/g, (_, c: string) => (c === 'n' ? '\n' : c))
    else if (/^'.*'$/.test(value)) value = value.slice(1, -1)
    vars.push({ key: m[1], value })
  }
  return vars
}

export function formatEnv(vars: EnvVar[]): string {
  const lines = vars.map(
    ({ key, value }) =>
      `${key}="${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')}"`
  )
  return [
    '# Managed by Forge (Project settings, Secrets & keys). Never committed to git.',
    ...lines,
    ''
  ].join('\n')
}

export async function readEnv(dir: string): Promise<EnvVar[]> {
  return parseEnv((await readProjectFile(dir, '.env.local')) ?? '')
}

export async function writeEnv(dir: string, vars: EnvVar[]): Promise<EnvVar[]> {
  const seen = new Set<string>()
  const clean = vars.filter((v) => {
    if (!ENV_KEY.test(v.key) || seen.has(v.key)) return false
    seen.add(v.key)
    return true
  })
  // Make sure the secrets file can never be committed, even in projects Forge did not create.
  await ensureIgnored(dir, '.env*')
  await writeProjectFile(dir, '.env.local', formatEnv(clean), { mode: 0o600 })
  return clean
}

/* ---------- skills ---------- */

export function parseSkill(slug: string, text: string): Skill {
  const fm = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  const meta = fm?.[1] ?? ''
  const field = (k: string): string =>
    meta.match(new RegExp(`^${k}:\\s*"?(.*?)"?\\s*$`, 'm'))?.[1]?.replace(/\\"/g, '"') ?? ''
  return {
    slug,
    name: field('name') || slug,
    description: field('description'),
    body: (fm?.[2] ?? text).trim()
  }
}

export function formatSkill(skill: Skill): string {
  const q = (s: string): string =>
    `"${s.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')}"`
  return `---\nname: ${skill.slug}\ndescription: ${q(skill.description)}\n---\n\n${skill.body.trim()}\n`
}

const SKILLS = '.claude/skills'

export async function listSkills(dir: string): Promise<Skill[]> {
  const entries = await readProjectDir(dir, SKILLS)
  const skills = await Promise.all(
    entries
      .filter((e) => e.isDirectory() && SKILL_SLUG.test(e.name))
      .map(async (e) => {
        const text = await readProjectFile(dir, `${SKILLS}/${e.name}/SKILL.md`)
        return text === null ? null : parseSkill(e.name, text)
      })
  )
  return skills.filter((s): s is Skill => s !== null).sort((a, b) => a.name.localeCompare(b.name))
}

export async function saveSkill(dir: string, skill: Skill): Promise<Skill[]> {
  if (!SKILL_SLUG.test(skill.slug))
    throw new Error('Skill names can use lowercase letters, numbers and dashes.')
  await mkdirInProject(dir, `${SKILLS}/${skill.slug}`)
  await writeProjectFile(dir, `${SKILLS}/${skill.slug}/SKILL.md`, formatSkill(skill))
  return listSkills(dir)
}

export async function deleteSkill(dir: string, slug: string): Promise<Skill[]> {
  if (!SKILL_SLUG.test(slug)) throw new Error('Unknown skill.')
  await removeFromProject(dir, `${SKILLS}/${slug}`)
  return listSkills(dir)
}

/* ---------- AI notes ---------- */

const NOTES_HEADER =
  '<!-- Notes for the AI that builds this project. Edited in Forge, Project settings. -->'

export async function readNotes(dir: string): Promise<string> {
  const text = (await readProjectFile(dir, 'AGENTS.md')) ?? ''
  return text.replace(NOTES_HEADER, '').trim()
}

export async function writeNotes(dir: string, notes: string): Promise<void> {
  await writeProjectFile(dir, 'AGENTS.md', `${NOTES_HEADER}\n\n${notes.trim()}\n`)
  // Claude Code reads CLAUDE.md, Codex reads AGENTS.md: point one at the other.
  const existing = await readProjectFile(dir, 'CLAUDE.md')
  if (existing === null) await writeProjectFile(dir, 'CLAUDE.md', '@AGENTS.md\n')
  else if (!existing.includes('@AGENTS.md'))
    await writeProjectFile(dir, 'CLAUDE.md', `@AGENTS.md\n\n${existing}`)
}

export async function readSettings(dir: string): Promise<Omit<ProjectSettings, 'permissions'>> {
  const [env, skills, notes] = await Promise.all([readEnv(dir), listSkills(dir), readNotes(dir)])
  return { env, skills, notes }
}
