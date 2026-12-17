import { describe, expect, it } from 'vitest'
import { HARNESS_INFOS } from '@shared/fixtures/harness-infos'
import { dayAgo, planLine, shortModelName, shortPath, sourceLabel } from './home-copy'

describe('shortModelName', () => {
  it('takes the model from a default label', () => {
    expect(shortModelName('Claude · Default (Opus 5.5)')).toBe('Opus 5.5')
  })
  it('drops the maker from a plain label', () => {
    expect(shortModelName('Claude Opus 5.5')).toBe('Opus 5.5')
    expect(shortModelName('GPT-5.5')).toBe('GPT-5.5')
  })
})

describe('planLine', () => {
  it('names the model and whose plan pays for it', () => {
    expect(planLine({ label: 'Claude · Default (Opus 5.5)', agent: 'claude' }, HARNESS_INFOS)).toBe(
      'Opus 5.5 · your Claude plan'
    )
    expect(planLine({ label: 'DeepSeek V4', agent: 'deepseek' }, HARNESS_INFOS)).toBe(
      'V4 · your DeepSeek account'
    )
  })
  it('is empty with no model', () => {
    expect(planLine(null, HARNESS_INFOS)).toBe('')
  })
})

describe('shortPath', () => {
  it('writes the home folder as ~', () => {
    expect(shortPath('/Users/ama/Forge Projects/amas-bakery')).toBe('~/Forge Projects/amas-bakery')
    expect(shortPath('/home/ama/site')).toBe('~/site')
    expect(shortPath('C:\\Users\\ama\\Forge Projects\\shop')).toBe('~\\Forge Projects\\shop')
  })
  it('leaves other paths alone', () => {
    expect(shortPath('/Volumes/Work/site')).toBe('/Volumes/Work/site')
  })
})

describe('dayAgo', () => {
  const now = new Date(2026, 11, 15, 10, 0)
  it('counts calendar days', () => {
    expect(dayAgo(new Date(2026, 11, 15, 1, 0).toISOString(), now)).toBe('Today')
    expect(dayAgo(new Date(2026, 11, 14, 23, 0).toISOString(), now)).toBe('Yesterday')
    expect(dayAgo(new Date(2026, 11, 12, 9, 0).toISOString(), now)).toBe('3d ago')
    expect(dayAgo(new Date(2026, 11, 1, 9, 0).toISOString(), now)).toBe('2w ago')
  })
})

describe('sourceLabel', () => {
  it('says New project until a folder or repository is picked', () => {
    expect(sourceLabel(null)).toEqual({ label: 'New project', where: null })
    expect(sourceLabel({ kind: 'folder', path: '/a/site', name: 'site' })).toEqual({
      label: 'site',
      where: '/a/site'
    })
    expect(sourceLabel({ kind: 'github', fullName: 'ama/shop' }).label).toBe('ama/shop')
  })
})
