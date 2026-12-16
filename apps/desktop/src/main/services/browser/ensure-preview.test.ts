import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PreviewStatus } from '@shared/models'

let status: PreviewStatus = { state: 'stopped' }
vi.mock('../preview/dev-server', () => ({ previewStatus: () => status }))

const { ensurePreview } = await import('./ensure-preview')

describe('the browser tools, when the app isn’t running', () => {
  beforeEach(() => {
    status = { state: 'stopped' }
  })

  it('use a running app as it is', async () => {
    status = { state: 'running', url: 'http://localhost:4000/' }
    expect(await ensurePreview('p')).toBe('http://localhost:4000/')
  })

  it('tell the AI to start it with run_server (Forge never starts it alone)', async () => {
    await expect(ensurePreview('p')).rejects.toThrow(/run_server/)
  })

  it('ask it to wait while it starts', async () => {
    status = { state: 'starting' }
    await expect(ensurePreview('p')).rejects.toThrow(/still starting/)
  })
})
