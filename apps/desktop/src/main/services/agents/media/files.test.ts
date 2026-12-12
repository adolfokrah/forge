import { describe, expect, it } from 'vitest'
import { mediaKind, newMedia, watchedMedia } from './files'

describe('mediaKind', () => {
  it('knows images and videos by their file type', () => {
    expect(mediaKind('hero-fox.png')).toBe('image')
    expect(mediaKind('Shot 1 (final).JPG')).toBe('image')
    expect(mediaKind('demo.mp4')).toBe('video')
    expect(mediaKind('cafe-jazz.mp3')).toBe('audio')
  })

  it('skips other files and hidden or temp files', () => {
    expect(mediaKind('notes.txt')).toBeNull()
    expect(mediaKind('.forge-tmp-1.png')).toBeNull()
    expect(mediaKind('logo.svg')).toBeNull()
  })
})

describe('watchedMedia', () => {
  it('takes media anywhere in the project, and in .forge/generated', () => {
    expect(watchedMedia('public/media/skyline.mp4')).toBe('public/media/skyline.mp4')
    expect(watchedMedia('src\\assets\\hero.webp')).toBe('src/assets/hero.webp')
    expect(watchedMedia('.forge/generated/fox.png')).toBe('.forge/generated/fox.png')
  })

  it('skips packages, builds, git and the rest of .forge', () => {
    expect(watchedMedia('node_modules/pkg/img.png')).toBeNull()
    expect(watchedMedia('dist/assets/hero.png')).toBeNull()
    expect(watchedMedia('.forge/attachments/shot.png')).toBeNull()
    expect(watchedMedia('src/routes/index.tsx')).toBeNull()
  })
})

describe('newMedia', () => {
  it('reports files written during the run, oldest first, once until rewritten', () => {
    const shown = new Map<string, number>()
    const since = 100
    expect(
      newMedia(
        shown,
        [
          { path: 'public/old.png', mtimeMs: 50 },
          { path: 'public/b.mp4', mtimeMs: 300 },
          { path: '.forge/generated/a.webp', mtimeMs: 200 }
        ],
        since
      )
    ).toEqual([
      { path: '.forge/generated/a.webp', kind: 'image' },
      { path: 'public/b.mp4', kind: 'video' }
    ])
    expect(newMedia(shown, [{ path: 'public/b.mp4', mtimeMs: 300 }], since)).toEqual([])
    expect(newMedia(shown, [{ path: 'public/b.mp4', mtimeMs: 400 }], since)).toEqual([
      { path: 'public/b.mp4', kind: 'video' }
    ])
  })
})
