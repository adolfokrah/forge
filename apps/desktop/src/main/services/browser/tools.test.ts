import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
vi.mock('../../lib/events', () => ({ emit: () => undefined }))
const { insidePreview } = await import('./tools')

describe('where the AI may click', () => {
  const frame = { x: 400, y: 80, width: 800, height: 700 }

  it('clicks inside the preview', () => {
    expect(insidePreview(frame, 600, 300)).toBe(true)
  })

  it('refuses points the page moved onto Forge’s own window', () => {
    expect(insidePreview(frame, 101, 681)).toBe(false)
    expect(insidePreview(frame, 1300, 300)).toBe(false)
    expect(insidePreview(frame, 400, 300)).toBe(false)
    expect(insidePreview(frame, Number.NaN, 300)).toBe(false)
  })
})
