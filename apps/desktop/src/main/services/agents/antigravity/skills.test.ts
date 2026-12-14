import { mkdtemp, mkdir, readFile, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { stageSkills, skillsNote } from './skills'

const skill = (dir: string, name: string, description: string): Promise<void> =>
  mkdir(join(dir, name), { recursive: true }).then(() =>
    writeFile(
      join(dir, name, 'SKILL.md'),
      `---\nname: ${name}\ndescription: ${description}\n---\n\n# ${name}\n`
    )
  )

describe('staging Forge skills for Antigravity', () => {
  it('copies each skill into .agents/skills and lists it in the prompt note', async () => {
    const root = await mkdtemp(join(tmpdir(), 'forge-skills-root-'))
    const other = await mkdtemp(join(tmpdir(), 'forge-skills-other-'))
    await skill(root, 'forge-design', 'Designs pages.')
    await skill(root, 'shared', 'From the first root.')
    await skill(other, 'shared', 'Duplicate name, skipped.')
    await skill(other, 'forge-server', 'Writes server code.')
    await mkdir(join(root, 'not-a-skill'))
    const staged = await stageSkills([root, other])
    expect(staged).not.toBeNull()
    if (!staged) return
    expect(staged.skills.map((s) => s.name)).toEqual(['forge-design', 'shared', 'forge-server'])
    expect(await readFile(staged.skills[0].path, 'utf-8')).toContain('Designs pages.')
    const note = skillsNote(staged)
    expect(note).toContain('forge-design: Designs pages.')
    expect(note).toContain(staged.skills[0].path)
  })

  it('returns null when there are no skills', async () => {
    expect(await stageSkills([])).toBeNull()
    const empty = await mkdtemp(join(tmpdir(), 'forge-skills-empty-'))
    expect(await stageSkills([empty])).toBeNull()
  })
})
