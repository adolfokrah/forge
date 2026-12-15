import { describe, expect, it } from 'vitest'
import { motionPickLine, motionTurnNote } from './motion-note'

describe('motionTurnNote', () => {
  it('names the open video and the guides', () => {
    const note = motionTurnNote({ video: 'launch', skillsDir: '/s', previewUrl: null })
    expect(note).toContain('.forge/motion/launch/')
    expect(note).toContain('/s')
    expect(note).not.toContain('preview is at')
    expect(note).toContain('add no [video:')
  })

  it('says a request makes a new video when none is open, and gives the preview', () => {
    const note = motionTurnNote({
      video: null,
      skillsDir: '/s',
      previewUrl: 'http://127.0.0.1:5173'
    })
    expect(note).toContain('no video open')
    expect(note).toContain('http://127.0.0.1:5173')
  })
})

describe('motionPickLine', () => {
  it('says which video, file, moment and element the person selected', () => {
    const line = motionPickLine(
      {
        path: '.forge/attachments/e.png',
        selector: '#title',
        tag: 'h1',
        text: 'Hello  world',
        html: 'h1 "Title"'
      },
      { video: 'launch', file: 'compositions/intro.html', time: 1.5 }
    )
    expect(line).toContain('.forge/motion/launch/')
    expect(line).toContain('compositions/intro.html, at 1.5s')
    expect(line).toContain('#title')
    expect(line).toContain('"Hello world"')
    expect(line).toContain('.forge/attachments/e.png')
  })
})
