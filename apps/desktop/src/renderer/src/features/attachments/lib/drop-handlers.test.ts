import { describe, expect, it, vi } from 'vitest'
import { dropHandlers } from './drop-handlers'

const files = (n: number): FileList => ({ length: n }) as unknown as FileList

describe('dropHandlers', () => {
  it('passes pasted and dropped files on', () => {
    const onFiles = vi.fn()
    const h = dropHandlers(onFiles)
    const preventDefault = vi.fn()
    h.onPaste({ clipboardData: { files: files(1) }, preventDefault } as never)
    h.onDrop({ dataTransfer: { files: files(2) }, preventDefault } as never)
    expect(onFiles).toHaveBeenCalledTimes(2)
    expect(preventDefault).toHaveBeenCalledTimes(2)
  })
  it('leaves text pastes and drops alone', () => {
    const onFiles = vi.fn()
    const h = dropHandlers(onFiles)
    const preventDefault = vi.fn()
    h.onPaste({ clipboardData: { files: files(0) }, preventDefault } as never)
    h.onDragOver({ dataTransfer: { types: ['text/plain'] }, preventDefault } as never)
    expect(onFiles).not.toHaveBeenCalled()
    expect(preventDefault).not.toHaveBeenCalled()
  })
  it('allows dragging files over', () => {
    const preventDefault = vi.fn()
    dropHandlers(vi.fn()).onDragOver({
      dataTransfer: { types: ['Files'] },
      preventDefault
    } as never)
    expect(preventDefault).toHaveBeenCalled()
  })
})
