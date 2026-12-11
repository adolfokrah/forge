import { describe, expect, it } from 'vitest'
import { frameFile } from './paths'

describe('the files the frame server serves', () => {
  it('serves a frame from the frames folder', () => {
    expect(frameFile('home.html', '')).toEqual({
      rel: '.forge/artifacts/frames/home.html',
      old: false
    })
    expect(frameFile('home.html', 'v=123')).toEqual({
      rel: '.forge/artifacts/frames/home.html',
      old: false
    })
    expect(frameFile('style.css', 'at=1')).toEqual({
      rel: '.forge/artifacts/frames/style.css',
      old: false
    })
  })

  it('serves a saved version for ?at=<time>, from the same address', () => {
    expect(frameFile('home.html', 'at=1796995627059')).toEqual({
      rel: '.forge/artifacts/history/home/1796995627059.html',
      old: true
    })
    expect(frameFile('home.html', 'v=2&at=42')).toEqual({
      rel: '.forge/artifacts/history/home/42.html',
      old: true
    })
  })

  it('takes only digits for the time', () => {
    expect(frameFile('home.html', 'at=../../x').old).toBe(false)
    expect(frameFile('home.html', 'at=12a').old).toBe(false)
  })
})
