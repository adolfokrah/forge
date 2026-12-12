import { describe, expect, it } from 'vitest'
import { linkedMedia, mediaKindOf, projectMediaPath } from './media'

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
