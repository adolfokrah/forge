import { describe, expect, it } from 'vitest'
import { scaffoldFiles } from './scaffold'

describe('scaffoldFiles', () => {
  it('titles the composition with the name, escaped', () => {
    const files = scaffoldFiles('Tom & <Jerry>')
    expect(files['index.html']).toContain('>Tom &#38; &#60;Jerry&#62;<')
    expect(JSON.parse(files['meta.json'])).toEqual({ name: 'Tom & <Jerry>' })
  })

  it('makes a root composition that registers its timeline', () => {
    const html = scaffoldFiles('X')['index.html']
    expect(html).toContain('data-composition-id="main"')
    expect(html).toContain('window.__timelines["main"] = tl')
  })

  it('never writes notes that name the video tool', () => {
    expect(Object.keys(scaffoldFiles('X'))).not.toContain('AGENTS.md')
    expect(Object.keys(scaffoldFiles('X'))).not.toContain('CLAUDE.md')
  })
})
