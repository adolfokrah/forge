import { describe, expect, it } from 'vitest'
import type { AgentStep } from '@shared/models'
import { skillStep } from './skill-steps'

const step = (label: string, detail: string | null, added?: number): AgentStep => ({
  id: 's',
  label,
  detail,
  state: 'running' as const,
  ...(added === undefined ? {} : { added })
})

describe('reading a skill, for every AI helper', () => {
  it('names the skill whether it was read with a tool or a command', () => {
    expect(
      skillStep(step('Read a file', '/app/forge-plugin/skills/impeccable/SKILL.md')).label
    ).toBe('Looked at the impeccable skill')
    expect(
      skillStep(step('Ran a command', 'sed -n 1,80p /x/skills/forge-github/SKILL.md')).label
    ).toBe('Looked at the forge-github skill')
    expect(skillStep(step('Read a file', 'C:\\Forge\\skills\\forge-design\\SKILL.md')).label).toBe(
      'Looked at the forge-design skill'
    )
  })

  it('leaves other steps and changes to a skill alone', () => {
    expect(skillStep(step('Read a file', 'src/App.tsx')).label).toBe('Read a file')
    expect(skillStep(step('Changed the skill', '.claude/skills/x/SKILL.md', 3)).label).toBe(
      'Changed the skill'
    )
    expect(skillStep(step('Run a command', 'rm /x/skills/foo/SKILL.md')).label).toBe(
      'Run a command'
    )
    expect(skillStep(step('Ran a command', 'echo hi > /x/skills/foo/SKILL.md')).label).toBe(
      'Ran a command'
    )
  })
})
