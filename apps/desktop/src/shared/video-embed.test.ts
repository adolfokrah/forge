import { describe, expect, it } from 'vitest'
import { isVideoEmbed, videoEmbedUrl, webMediaFile } from './video-embed'

describe('videoEmbedUrl', () => {
  it('turns YouTube links into the no-cookie player', () => {
    const embed = 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ'
    expect(videoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(embed)
    expect(videoEmbedUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(embed)
    expect(videoEmbedUrl('https://m.youtube.com/shorts/dQw4w9WgXcQ')).toBe(embed)
    expect(videoEmbedUrl('https://youtu.be/dQw4w9WgXcQ?t=1m30s')).toBe(`${embed}?start=90`)
  })

  it('turns Vimeo links into its player', () => {
    expect(videoEmbedUrl('https://vimeo.com/76979871')).toBe(
      'https://player.vimeo.com/video/76979871'
    )
  })

  it('leaves other links alone', () => {
    expect(videoEmbedUrl('https://www.youtube.com/@channel')).toBeNull()
    expect(videoEmbedUrl('http://youtu.be/dQw4w9WgXcQ')).toBeNull()
    expect(videoEmbedUrl('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull()
  })
})

describe('isVideoEmbed', () => {
  it('allows only the embed players', () => {
    expect(isVideoEmbed('https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=9')).toBe(true)
    expect(isVideoEmbed('https://player.vimeo.com/video/76979871')).toBe(true)
    expect(isVideoEmbed('https://www.youtube-nocookie.com/account')).toBe(false)
    expect(isVideoEmbed('https://www.youtube.com/embed/dQw4w9WgXcQ')).toBe(false)
  })
})

describe('webMediaFile', () => {
  it('knows direct video and sound links', () => {
    expect(webMediaFile('https://cdn.example.com/a/clip.mp4?sig=1')).toBe('video')
    expect(webMediaFile('https://cdn.example.com/a/song.mp3')).toBe('audio')
    expect(webMediaFile('https://cdn.example.com/a/clip.jpg')).toBeNull()
    expect(webMediaFile('http://cdn.example.com/clip.mp4')).toBeNull()
  })
})
