import { describe, expect, it, vi } from 'vitest'

vi.mock('electron', () => ({ nativeImage: { createFromBuffer: vi.fn() } }))
const { pickTarget } = await import('./app-window')
const { opensWindow } = await import('../preview/dev-server')

describe('a desktop app’s own window', () => {
  it('is the first page target, never DevTools', () => {
    const ws = 'ws://127.0.0.1:1/devtools/page/x'
    expect(
      pickTarget([
        { id: 'd', type: 'page', url: 'devtools://devtools/bundled/x', webSocketDebuggerUrl: ws },
        {
          id: 'w',
          type: 'service_worker',
          url: 'http://localhost:5173/sw.js',
          webSocketDebuggerUrl: ws
        },
        { id: 'a', type: 'page', url: 'http://localhost:5173/', webSocketDebuggerUrl: ws }
      ])?.id
    ).toBe('a')
    expect(pickTarget([])).toBeNull()
  })

  it('is what a start command with a debugging port opens', () => {
    expect(opensWindow('npx electron-vite dev -w --remoteDebuggingPort $PORT')).toBe(true)
    expect(opensWindow('electron . --remote-debugging-port=$PORT')).toBe(true)
    expect(opensWindow('npm run dev -- --port $PORT')).toBe(false)
  })
})
