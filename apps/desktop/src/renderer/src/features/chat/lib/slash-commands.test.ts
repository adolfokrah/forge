import { describe, expect, it } from 'vitest'
import type { SlashCommandInfo } from '@shared/models'
import { groupBySource, matchCommands, slashQuery } from './slash-commands'

const cmd = (name: string, description = ''): SlashCommandInfo =>
  ({ name, description, source: 'project' }) as SlashCommandInfo

describe('slashQuery', () => {
  it('reads the word after a leading slash', () => {
    expect(slashQuery('/')).toBe('')
    expect(slashQuery('/Brand')).toBe('brand')
    expect(slashQuery('/plugin:skill')).toBe('plugin:skill')
  })

  it('is null once there is a space or no slash', () => {
    expect(slashQuery('/brand voice')).toBeNull()
    expect(slashQuery('hello')).toBeNull()
  })
})

describe('matchCommands', () => {
  it('matches the name or the description', () => {
    const list = [cmd('brand-voice'), cmd('deploy', 'Publish the site'), cmd('other')]
    expect(matchCommands(list, 'brand').map((c) => c.name)).toEqual(['brand-voice'])
    expect(matchCommands(list, 'publish').map((c) => c.name)).toEqual(['deploy'])
  })

  it('shows at most 40', () => {
    const many = Array.from({ length: 50 }, (_, i) => cmd(`c${i}`))
    expect(matchCommands(many, '')).toHaveLength(40)
  })
})

describe('groupBySource', () => {
  it('groups runs of commands from one place', () => {
    const c = (name: string, source: 'forge' | 'project'): SlashCommandInfo => ({
      name,
      description: '',
      source
    })
    expect(
      groupBySource([c('a', 'project'), c('b', 'project'), c('c', 'forge')]).map((g) => [
        g.source,
        g.items.map((i) => i.name)
      ])
    ).toEqual([
      ['project', ['a', 'b']],
      ['forge', ['c']]
    ])
  })
})
