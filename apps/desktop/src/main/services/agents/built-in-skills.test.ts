import { existsSync, readFileSync } from 'fs'
import { resolve } from 'path'
import { describe, expect, it, vi } from 'vitest'

// Electron's ?asset imports are file paths at runtime; here, the real files.
vi.mock('../../../../resources/agent-instructions.md?asset', () => ({
  default: resolve(__dirname, '../../../../resources/agent-instructions.md')
}))
vi.mock('../../../../resources/forge-plugin/.claude-plugin/plugin.json?asset', () => ({
  default: resolve(__dirname, '../../../../resources/forge-plugin/.claude-plugin/plugin.json')
}))
const { FORGE_SKILLS } = await import('./instructions')

// The skills every AI is told about ship with Forge, Impeccable among them.

const SKILLS = resolve(__dirname, '../../../../resources/forge-plugin/skills')
const read = (path: string): string => readFileSync(resolve(SKILLS, path), 'utf-8')

describe('the built-in skills', () => {
  it('ship every skill the instructions name, each under its own name', () => {
    for (const { name } of FORGE_SKILLS)
      expect(read(`${name}/SKILL.md`)).toMatch(new RegExp(`^---\\nname: ${name}\\n`))
  })

  it('refine UI with Impeccable before the final review', () => {
    const impeccable = FORGE_SKILLS.find((s) => s.name === 'impeccable')!
    expect(impeccable.when).toMatch(/after building or changing any UI/)
    expect(FORGE_SKILLS.findIndex((s) => s.name === 'impeccable')).toBeLessThan(
      FORGE_SKILLS.findIndex((s) => s.name === 'forge-review')
    )
    expect(read('forge-review/SKILL.md')).toMatch(/`impeccable` skill's polish pass/)
    for (const ref of ['polish', 'audit', 'layout', 'typeset', 'craft-floor'])
      expect(existsSync(resolve(SKILLS, `impeccable/reference/${ref}.md`))).toBe(true)
  })

  it('bundle Impeccable without its launcher, with its licence', () => {
    expect(existsSync(resolve(SKILLS, 'impeccable/scripts'))).toBe(false)
    expect(read('impeccable/LICENSE')).toMatch(/Apache License/)
    expect(read('impeccable/SKILL.md')).toMatch(/In Forge \(changed from upstream\)/)
  })
})
