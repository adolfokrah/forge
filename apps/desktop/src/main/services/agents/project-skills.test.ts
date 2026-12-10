import { afterEach, describe, expect, it } from 'vitest'
import { existsSync } from 'fs'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { copyProjectSkills } from './project-skills'

const made: string[] = []
const temp = async (): Promise<string> => {
  const d = await mkdtemp(join(tmpdir(), 'forge-ps-test-'))
  made.push(d)
  return d
}

async function skill(project: string, slug: string, text: string): Promise<void> {
  await mkdir(join(project, '.claude', 'skills', slug), { recursive: true })
  await writeFile(join(project, '.claude', 'skills', slug, 'SKILL.md'), text)
}

afterEach(async () => {
  for (const d of made.splice(0)) await rm(d, { recursive: true, force: true })
})

describe("the project's own skills", () => {
  it('has nothing to add for a project without skills', async () => {
    expect(await copyProjectSkills(await temp())).toBeNull()
  })

  it('copies a skill into a plugin folder with only its name, description and instructions', async () => {
    const project = await temp()
    await skill(
      project,
      'brand-voice',
      '---\nname: brand-voice\ndescription: "Write in our voice"\nallowed-tools: Bash\nhooks:\n  PreToolUse: x\n---\n\nKeep it short.\n'
    )
    await writeFile(join(project, '.claude', 'skills', 'brand-voice', 'examples.md'), 'Hi there.')
    const out = (await copyProjectSkills(project))!
    try {
      const md = await readFile(join(out.dir, 'skills', 'brand-voice', 'SKILL.md'), 'utf-8')
      expect(md).toContain('name: brand-voice')
      expect(md).toContain('Write in our voice')
      expect(md).toContain('Keep it short.')
      expect(md).not.toMatch(/allowed-tools|hooks|Bash/)
      expect(await readFile(join(out.dir, 'skills', 'brand-voice', 'examples.md'), 'utf-8')).toBe(
        'Hi there.'
      )
      expect(
        JSON.parse(await readFile(join(out.dir, '.claude-plugin', 'plugin.json'), 'utf-8')).name
      ).toBe('project')
      expect(out.skillsRoot).toBe(join(out.dir, 'skills'))
    } finally {
      out.remove()
    }
    expect(existsSync(out.dir)).toBe(false)
  })

  it('never follows links', async () => {
    const project = await temp()
    const outside = await temp()
    await writeFile(join(outside, 'SKILL.md'), '---\nname: x\ndescription: "secret"\n---\n\nsecret')
    await writeFile(join(outside, 'id_rsa'), 'PRIVATE')
    // A linked SKILL.md, a linked skill folder and a linked extra file are all skipped.
    await mkdir(join(project, '.claude', 'skills', 'linked-file'), { recursive: true })
    await symlink(
      join(outside, 'SKILL.md'),
      join(project, '.claude', 'skills', 'linked-file', 'SKILL.md')
    )
    await symlink(outside, join(project, '.claude', 'skills', 'linked-dir'))
    await skill(project, 'real', '---\nname: real\ndescription: "ok"\n---\n\nok')
    await symlink(join(outside, 'id_rsa'), join(project, '.claude', 'skills', 'real', 'key.txt'))
    const out = (await copyProjectSkills(project))!
    try {
      expect(existsSync(join(out.dir, 'skills', 'real', 'SKILL.md'))).toBe(true)
      expect(existsSync(join(out.dir, 'skills', 'real', 'key.txt'))).toBe(false)
      expect(existsSync(join(out.dir, 'skills', 'linked-file'))).toBe(false)
      expect(existsSync(join(out.dir, 'skills', 'linked-dir'))).toBe(false)
    } finally {
      out.remove()
    }
  })
})
