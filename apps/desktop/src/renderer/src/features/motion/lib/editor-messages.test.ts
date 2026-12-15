import { describe, expect, it } from 'vitest'
import { readEditorMessage, toSelection } from './editor-messages'

const snapshot = {
  label: 'Title',
  tagName: 'H1',
  sourceFile: 'compositions/intro.html',
  currentTime: 1.25,
  target: { id: 'title', selector: 'h1' },
  textContent: 'Hello',
  dataAttributes: {},
  thumbnailUrl: '/api/projects/x/thumbnail/index.html?t=1'
}

describe('editor messages', () => {
  it('reads a selection in Forge’s shape', () => {
    expect(toSelection(snapshot)).toEqual({
      label: 'Title',
      kind: 'h1',
      file: 'compositions/intro.html',
      selector: '#title',
      time: 1.25,
      text: 'Hello',
      thumbnailPath: '/api/projects/x/thumbnail/index.html?t=1'
    })
  })

  it('prefers the stable data-hf-id', () => {
    expect(toSelection({ ...snapshot, target: { id: 'title', hfId: 'hf-ab12' } })?.selector).toBe(
      '[data-hf-id="hf-ab12"]'
    )
  })

  it('calls a scene a scene', () => {
    expect(
      toSelection({ ...snapshot, dataAttributes: { 'data-composition-src': 'x' } })?.kind
    ).toBe('scene')
  })

  it('ignores messages that are not the editor’s', () => {
    expect(readEditorMessage({ forge: 'artifacts', key: 1 })).toBeNull()
    expect(readEditorMessage('hi')).toBeNull()
    expect(
      readEditorMessage({ forge: 'motion', type: 'selection', key: 2, selections: [] })
    ).toEqual({ type: 'selection', key: 2, selections: [] })
  })

  it('never takes a picture address from another site', () => {
    expect(
      toSelection({ ...snapshot, thumbnailUrl: 'https://evil.example/x.png' })?.thumbnailPath
    ).toBeNull()
  })

  it('reads several layers and their pictures', () => {
    const m = readEditorMessage({
      forge: 'motion',
      type: 'selection',
      key: 3,
      selections: [snapshot, { ...snapshot, label: 'Logo' }, 'junk']
    })
    expect(m?.type === 'selection' && m.selections.map((s) => s.label)).toEqual(['Title', 'Logo'])
    const pics = readEditorMessage({
      forge: 'motion',
      type: 'selection-images',
      key: 3,
      images: [new ArrayBuffer(2), null]
    })
    expect(
      pics?.type === 'selection-images' && pics.images.map((i) => i?.byteLength ?? null)
    ).toEqual([2, null])
  })
})
