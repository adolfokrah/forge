import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { PreviewStatus } from '@shared/models'

let level = 'auto'
let allow = true
const started: { name: string; command: string; restart?: boolean }[] = []
let site: PreviewStatus = { state: 'running', url: 'http://localhost:5173/' }
vi.mock('../settings/permissions', () => ({ getPermissionLevel: () => level }))
vi.mock('./permission', () => ({ allowed: async () => allow }))
vi.mock('../projects/store', () => ({ getProject: async () => ({ id: 'p', path: '/p' }) }))
vi.mock('../preview/dev-server', () => ({
  startPreview: async (_id: string, _d: string, _c: string, o: { command: string }) => {
    started.push({ name: 'Website', command: o.command })
    return site
  },
  stopSite: () => started.push({ name: 'Website', command: '', restart: true })
}))
vi.mock('../preview/processes', () => ({
  PHONE_PROCESS: 'Mobile app',
  startProcess: async (_id: string, name: string, _d: string, command: string) => {
    started.push({ name, command })
    return { state: 'running', url: name === 'Mobile app' ? 'http://localhost:8081/' : '' }
  },
  stopProcess: () => undefined
}))

const { runServer } = await import('./run-server')

describe('run_server', () => {
  beforeEach(() => {
    level = 'auto'
    allow = true
    started.length = 0
    site = { state: 'running', url: 'http://localhost:5173/' }
  })

  it('runs any command as the website and says where it answers', async () => {
    const r = await runServer('p', { command: 'npx next dev -p $PORT' })
    expect(started).toEqual([{ name: 'Website', command: 'npx next dev -p $PORT' }])
    expect(r.text).toContain('http://localhost:5173/')
    expect(r.text).toContain('browser_navigate')
  })

  it('knows the mobile app and other processes by name', async () => {
    await runServer('p', { command: 'npx expo start --port $PORT', name: 'expo' })
    await runServer('p', { command: 'node worker.js', name: 'Worker' })
    expect(started.map((s) => s.name)).toEqual(['Mobile app', 'Worker'])
  })

  it('asks first in "Always ask", and stops on No', async () => {
    level = 'ask'
    allow = false
    await expect(runServer('p', { command: 'npm run dev' })).rejects.toThrow(/didn’t allow/)
    expect(started).toEqual([])
  })

  it('refuses several lines, and says why a start failed', async () => {
    await expect(runServer('p', { command: 'a\nb' })).rejects.toThrow(/one line/)
    site = { state: 'failed', message: 'The preview did not start.' }
    await expect(runServer('p', { command: 'npm run dev' })).rejects.toThrow(/didn't start/)
  })
})
