import { describe, expect, it } from 'vitest'
import { editorUrl, readyUrl } from './editor-url'

describe('editorUrl', () => {
  it('opens the video on this computer with the theme', () => {
    expect(editorUrl(4300, 'launch-film', 'dark')).toBe(
      'http://127.0.0.1:4300/?theme=dark#project/launch-film'
    )
    expect(readyUrl(4300)).toBe('http://127.0.0.1:4300/__hyperframes_config')
  })
})
