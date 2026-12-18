import { describe, expect, it, vi } from 'vitest'
import { mkdtemp } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'

vi.mock('electron', () => ({
  BrowserWindow: { getAllWindows: () => [] },
  app: { getVersion: () => '0' }
}))
vi.mock('./instructions', () => ({
  FORGE_PLUGIN_DIR: '/dev/null',
  FORGE_SKILLS: [{ name: 'forge-github', when: '' }],
  skillFile: (name: string) => `/forge/skills/${name}/SKILL.md`,
  agentInstructions: async () => ''
}))
const { withSkill } = await import('./project-prompt')
const { saveSkill } = await import('../settings/project-settings')

describe('skills as slash commands', () => {
  it('spells out a known /skill for the AI', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-skill-'))
    await saveSkill(dir, {
      slug: 'brand-voice',
      name: 'brand-voice',
      description: 'Voice',
      body: 'Be warm.'
    })
    const prompt = await withSkill(dir, '/brand-voice rewrite the hero')
    expect(prompt).toContain('.claude/skills/brand-voice/SKILL.md')
    expect(prompt.endsWith('rewrite the hero')).toBe(true)
  })

  it('spells out Forge\u2019s own skills too (the Save menu sends /forge-github)', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-skill-'))
    const prompt = await withSkill(dir, '/forge-github Save my changes to GitHub.')
    expect(prompt).toContain('/forge/skills/forge-github/SKILL.md')
    expect(prompt.endsWith('Save my changes to GitHub.')).toBe(true)
    // As Claude's "/" menu writes it.
    expect(await withSkill(dir, '/forge:forge-github save')).toContain('forge-github/SKILL.md')
  })

  it('leaves unknown slashes and normal text alone', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'forge-skill-'))
    expect(await withSkill(dir, '/nope do it')).toBe('/nope do it')
    expect(await withSkill(dir, 'make it blue')).toBe('make it blue')
  })
})
