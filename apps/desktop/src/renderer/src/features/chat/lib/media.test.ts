import { describe, expect, it } from 'vitest'
import {
  groupMedia,
  imageLayout,
  linkedMedia,
  mediaKindOf,
  mentionedMedia,
  projectMediaPath,
  usedImage
} from './media'

const dir = '/Users/me/Forge/projects/shop'

describe('projectMediaPath', () => {
  it('turns local paths into project paths', () => {
    expect(projectMediaPath(`${dir}/public/images/a.jpg`, dir)).toBe('public/images/a.jpg')
    expect(projectMediaPath(`file://${dir}/.forge/generated/fox%20one.png`, dir)).toBe(
      '.forge/generated/fox one.png'
    )
    expect(projectMediaPath('./public/a.webp', dir)).toBe('public/a.webp')
    expect(projectMediaPath('/images/hero.png?v=2', dir)).toBe('public/images/hero.png')
  })

  it('leaves web links, other files and paths out of the project alone', () => {
    expect(projectMediaPath('https://images.unsplash.com/a.jpg', dir)).toBeNull()
    expect(projectMediaPath('data:image/png;base64,AAA', dir)).toBeNull()
    expect(projectMediaPath(`${dir}/README.md`, dir)).toBeNull()
    expect(projectMediaPath('../other/a.png', dir)).toBeNull()
  })
})

describe('mediaKindOf', () => {
  it('knows images and videos', () => {
    expect(mediaKindOf('a.JPG')).toBe('image')
    expect(mediaKindOf('a.mp4')).toBe('video')
    expect(mediaKindOf('a.wav')).toBe('audio')
    expect(mediaKindOf('a.svg')).toBeNull()
  })
})

describe('linkedMedia', () => {
  it('collects the project files a reply shows with markdown', () => {
    const text = `Here it is:\n\n![Skyline](${dir}/public/media/sky.jpg)\n\n![clip](<public/a b.mp4>) and ![web](https://x.com/a.png)`
    expect([...linkedMedia([text], dir)]).toEqual(['public/media/sky.jpg', 'public/a b.mp4'])
  })
})

describe('groupMedia', () => {
  it('splits images from players', () => {
    const img = { path: 'public/a.png', kind: 'image' as const }
    const song = { path: 'public/a.mp3', kind: 'audio' as const }
    expect(groupMedia([song, img])).toEqual({ images: [img], players: [song] })
  })
})

describe('imageLayout', () => {
  const made = { path: '.forge/generated/a.png', kind: 'image' as const }
  const saved = { path: 'public/menu/counter.jpg', kind: 'image' as const }
  it('shows several in a grid, one made large, one saved as a row', () => {
    expect(imageLayout([made, saved])).toBe('grid')
    expect(imageLayout([made])).toBe('picture')
    expect(imageLayout([saved])).toBe('row')
    expect(imageLayout([])).toBeNull()
  })
})

describe('usedImage', () => {
  const grid = ['.forge/generated/hero-1.png', '.forge/generated/hero-2.png']
  it('marks the one image the reply names', () => {
    const named = mentionedMedia(['I used `hero-2.png` for the top.'], grid)
    expect(usedImage(grid, named)).toBe('.forge/generated/hero-2.png')
  })
  it('marks none when it names several, or for a single image', () => {
    expect(usedImage(grid, mentionedMedia(['hero-1.png and hero-2.png'], grid))).toBeNull()
    expect(usedImage(grid.slice(0, 1), new Set(grid))).toBeNull()
  })
})
