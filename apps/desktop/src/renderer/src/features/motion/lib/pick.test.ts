import { describe, expect, it } from 'vitest'
import { pickedFromSelection, selectionKindLabel } from './pick'

const sel = {
  label: 'Title',
  kind: 'h1',
  file: 'index.html',
  selector: '#title',
  time: 2,
  text: '',
  thumbnailPath: null
}

describe('pickedFromSelection', () => {
  it('carries the video, file and moment for the AI', () => {
    const p = pickedFromSelection(sel, 'launch', null)
    expect(p.motion).toEqual({ video: 'launch', file: 'index.html', time: 2 })
    expect(p.selector).toBe('#title')
    expect(p.text).toBe('Title')
    expect(p.image.byteLength).toBe(0)
  })

  it('names scenes and layers', () => {
    expect(selectionKindLabel(sel)).toBe('Layer')
    expect(selectionKindLabel({ ...sel, kind: 'scene' })).toBe('Scene')
  })
})
