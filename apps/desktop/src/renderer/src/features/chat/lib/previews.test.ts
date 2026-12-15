import { describe, expect, it } from 'vitest'
import { groupPreviews, sectionOf } from './previews'

describe('preview cards', () => {
  it('gathers runs of previews into groups', () => {
    expect(
      groupPreviews([
        { text: 'a' },
        { preview: '/about' },
        { preview: '/install' },
        { text: 'b' },
        { preview: '/' }
      ])
    ).toEqual([
      { text: 'a' },
      { previews: ['/about', '/install'] },
      { text: 'b' },
      { previews: ['/'] }
    ])
  })

  it('keeps video cards as they are', () => {
    expect(groupPreviews([{ video: 'launch' }, { preview: '/' }])).toEqual([
      { video: 'launch' },
      { previews: ['/'] }
    ])
  })

  it('reads the section from the path', () => {
    expect(sectionOf('/#download')).toBe('download')
    expect(sectionOf('/about')).toBeNull()
  })
})
