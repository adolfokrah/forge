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
const { describeTool } = await import('./claude/parse')

// What the AI is told about Artifacts: pages, Forge's own pages, the style and components
// (made from anything, synced both ways), and arranging the board.

const RES = resolve(__dirname, '../../../../resources')
const read = (path: string): string => readFileSync(resolve(RES, path), 'utf-8')
const instructions = read('agent-instructions.md')
const styles = read('forge-plugin/skills/forge-styles/SKILL.md')
const components = read('forge-plugin/skills/forge-components/SKILL.md')

describe('the Artifacts guides', () => {
  it('ship the style and components skills, listed for the AI and named in the chat', () => {
    for (const name of ['forge-styles', 'forge-components']) {
      expect(existsSync(resolve(RES, `forge-plugin/skills/${name}/SKILL.md`))).toBe(true)
      expect(FORGE_SKILLS.some((s) => s.name === name)).toBe(true)
      expect(describeTool('Skill', { skill: `forge:${name}` }, '/p').label).toMatch(/^Followed the/)
    }
  })

  it('say the board is pages, and frames go on the page they’re about', () => {
    expect(instructions).toContain(
      'The board is a set of pages, like a design tool, not one canvas'
    )
    expect(instructions).toContain('Each message lists the board’s pages.'.replace('’', "'"))
  })

  it('keep frames off Site style and Components', () => {
    expect(instructions).toContain('Never put a frame on them')
    expect(instructions).toContain("never change which page the person's frames are on")
    expect(components).toContain("Don't write frames there")
  })

  it('make components from every reusable piece, with no fixed list, from any source', () => {
    expect(components).toContain('There is no fixed list and no fixed number')
    expect(components).toMatch(/The site's code[\s\S]*The frames on the board[\s\S]*Neither yet/)
    expect(FORGE_SKILLS.find((s) => s.name === 'forge-components')!.when).toContain(
      'as many as there are'
    )
  })

  it('make the style from the site, the frames or a direction, asked from anywhere', () => {
    expect(styles).toContain('if frames are already sketched, take the look from them')
    expect(styles).toContain('from the Preview or the board, before or after components')
    expect(instructions).toContain('from anywhere (the Preview or the board) and in any order')
  })

  it('sync the style and components both ways, never one when asked for the other', () => {
    expect(instructions).toContain('Asked to apply the Artifacts components to the site')
    expect(instructions).toContain("don't delete it from the site")
    expect(instructions).toContain('Never do one when the person asked for the other')
  })

  it('arrange the board through a layout file, never board.json', () => {
    expect(instructions).toContain('.forge/artifacts/arrange/layout.json')
    expect(instructions).toContain('Never edit board.json or the frame files for this')
  })
})
