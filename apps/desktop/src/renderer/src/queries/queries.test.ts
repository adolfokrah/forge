import { afterEach, describe, expect, it } from 'vitest'
import type { AgentStatus, AgentUsage, Project } from '@shared/models'
import { queryClient } from '@renderer/lib/query'
import { projectsKey, rememberProject } from './projects'
import { setAgentUsage, usageKey } from './usage'
import { defaultAgent } from './agents'

afterEach(() => queryClient.clear())

const project = (id: string): Project => ({ id, name: id }) as Project

describe('cached projects list', () => {
  it('puts a new or opened project at the top, once', () => {
    queryClient.setQueryData(projectsKey, [project('a'), project('b')])
    rememberProject(project('b'))
    expect(queryClient.getQueryData<Project[]>(projectsKey)?.map((p) => p.id)).toEqual(['b', 'a'])
  })
})

describe('AI plan usage pushed by main', () => {
  it('updates one agent, keeps the other and removes a cleared one', () => {
    const claude = { agent: 'claude', windows: [], blocked: false } as unknown as AgentUsage
    const codex = { agent: 'codex', windows: [], blocked: true } as unknown as AgentUsage
    setAgentUsage('claude', claude)
    setAgentUsage('codex', codex)
    expect(queryClient.getQueryData(usageKey)).toEqual({ claude, codex })
    setAgentUsage('claude', null)
    expect(queryClient.getQueryData(usageKey)).toEqual({ codex })
  })
})

describe('default agent', () => {
  it('takes the first ready AI, in the harnesses’ order (Claude first)', () => {
    const agents = [
      { id: 'claude', installed: true, loggedIn: false },
      { id: 'codex', installed: true, loggedIn: true },
      { id: 'deepseek', installed: true, loggedIn: true }
    ] as AgentStatus[]
    expect(defaultAgent(agents)?.id).toBe('codex')
    expect(
      defaultAgent([{ id: 'claude', installed: true, loggedIn: true }] as AgentStatus[])?.id
    ).toBe('claude')
    expect(
      defaultAgent([{ id: 'claude', installed: true, loggedIn: false }] as AgentStatus[])
    ).toBe(null)
  })

  it('lists the free AI first but defaults to it only when nothing else is ready', () => {
    const free = { id: 'opencode', installed: true, loggedIn: true, fallback: true }
    const claude = { id: 'claude', installed: true, loggedIn: true }
    expect(defaultAgent([free, claude] as AgentStatus[])?.id).toBe('claude')
    expect(defaultAgent([free] as AgentStatus[])?.id).toBe('opencode')
  })
})
