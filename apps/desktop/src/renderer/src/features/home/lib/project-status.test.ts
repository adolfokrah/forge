import { describe, expect, it } from 'vitest'
import { projectStatus, siteHost } from './project-status'

describe('projectStatus', () => {
  it('shows a published site as live with its address', () => {
    expect(projectStatus('web', { url: 'https://forgeai.run/' })).toEqual({
      label: 'Live · forgeai.run',
      live: true
    })
  })
  it('shows the kind of project when nothing is published', () => {
    expect(projectStatus(undefined, null)).toEqual({ label: 'Local', live: false })
    expect(projectStatus('desktop', null).label).toBe('Desktop app')
    expect(projectStatus('motion', null).label).toBe('Motion')
  })
  it('strips the scheme and path', () => {
    expect(siteHost('http://a.b.com/x/y')).toBe('a.b.com')
  })
})
