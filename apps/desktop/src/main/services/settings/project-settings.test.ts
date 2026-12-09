import { describe, expect, it } from 'vitest'
import { mkdtemp, readFile, stat } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import {
  formatEnv,
  formatSkill,
  parseEnv,
  parseSkill,
  readSettings,
  saveSkill,
  writeEnv,
  writeNotes
} from './project-settings'

const tmp = (): Promise<string> => mkdtemp(join(tmpdir(), 'forge-settings-'))

describe('secrets (.env.local)', () => {
  it('round-trips backslashes, so a secret survives every rewrite', () => {
    const vars = [
      { key: 'A', value: 'p\\a\\\\ss\\nword' },
      { key: 'B', value: 'ends with \\' },
      { key: 'C', value: 'q"\\"x\nline' }
    ]
    const once = parseEnv(formatEnv(vars))
    expect(once).toEqual(vars)
    expect(parseEnv(formatEnv(once))).toEqual(vars)
  })

  it('round-trips values with quotes, spaces and newlines', () => {
    const vars = [
      { key: 'VITE_STRIPE_KEY', value: 'pk_test_123' },
      { key: 'NOTE', value: 'has "quotes" and\na newline' }
    ]
    expect(parseEnv(formatEnv(vars))).toEqual(vars)
  })

  it('reads plain env files written by hand', () => {
    expect(parseEnv("# c\nexport A=1\nB='two words'\nnot a line\n")).toEqual([
      { key: 'A', value: '1' },
      { key: 'B', value: 'two words' }
    ])
  })

  it('drops bad or duplicate names, keeps the file private and out of git', async () => {
    const dir = await tmp()
    const saved = await writeEnv(dir, [
      { key: 'OK', value: '1' },
      { key: 'OK', value: '2' },
      { key: 'bad name', value: 'x' }
    ])
    expect(saved).toEqual([{ key: 'OK', value: '1' }])
    expect((await stat(join(dir, '.env.local'))).mode & 0o777).toBe(0o600)
    expect(await readFile(join(dir, '.gitignore'), 'utf-8')).toContain('.env*')
  })
})

describe('skills and notes', () => {
  it('writes SKILL.md that Claude Code can load, and reads it back', async () => {
    const skill = {
      slug: 'brand-voice',
      name: 'brand-voice',
      description: 'Use for "all" copy',
      body: 'Be warm.'
    }
    expect(parseSkill('brand-voice', formatSkill(skill))).toEqual(skill)
    const dir = await tmp()
    await saveSkill(dir, skill)
    expect(await readFile(join(dir, '.claude/skills/brand-voice/SKILL.md'), 'utf-8')).toMatch(
      /^---\nname: brand-voice\n/
    )
  })

  it('rejects skill names that could escape the skills folder', async () => {
    await expect(
      saveSkill(await tmp(), { slug: '../evil', name: '', description: 'x', body: 'x' })
    ).rejects.toThrow()
  })

  it('keeps notes in AGENTS.md and points CLAUDE.md at them', async () => {
    const dir = await tmp()
    await writeNotes(dir, 'Brand color: amber.')
    expect(await readFile(join(dir, 'CLAUDE.md'), 'utf-8')).toBe('@AGENTS.md\n')
    expect((await readSettings(dir)).notes).toBe('Brand color: amber.')
  })
})
