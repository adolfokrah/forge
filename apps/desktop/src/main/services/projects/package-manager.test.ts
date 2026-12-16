import { describe, expect, it } from 'vitest'
import { mkdir, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { devCommand, lockfileManager, readStartConfig } from './package-manager'

const temp = (): Promise<string> => mkdtemp(join(tmpdir(), 'forge-pm-'))

describe('starting a project', () => {
  it('runs Vite for Forge’s own projects', async () => {
    const dir = await temp()
    expect(await devCommand(dir, 5173)).toEqual({
      kind: 'vite',
      args: ['--host', '127.0.0.1', '--port', '5173', '--strictPort']
    })
  })

  it('runs the command the AI saved for other projects', async () => {
    const dir = await temp()
    await mkdir(join(dir, '.forge'))
    await writeFile(
      join(dir, '.forge/start.json'),
      JSON.stringify({ start: ' npx next dev -H 127.0.0.1 -p $PORT ', install: 'npm ci' })
    )
    expect(await devCommand(dir, 3000)).toEqual({
      kind: 'shell',
      command: 'npx next dev -H 127.0.0.1 -p $PORT'
    })
    expect(await readStartConfig(dir)).toEqual({
      start: 'npx next dev -H 127.0.0.1 -p $PORT',
      install: 'npm ci'
    })
  })

  it('reads a mobile app and other processes, keeping only sensible ones', async () => {
    const dir = await temp()
    await mkdir(join(dir, '.forge'))
    await writeFile(
      join(dir, '.forge/start.json'),
      JSON.stringify({
        start: 'vite',
        phone: 'expo start --port $PORT',
        also: { Worker: 'node worker.js', Server: 'x', 'bad\nname': 'y', Empty: ' ' }
      })
    )
    const config = await readStartConfig(dir)
    expect(config?.phone).toBe('expo start --port $PORT')
    expect(config?.also).toEqual({ Worker: 'node worker.js' })
  })

  it('ignores a broken or empty start file', async () => {
    const dir = await temp()
    await mkdir(join(dir, '.forge'))
    await writeFile(join(dir, '.forge/start.json'), '{ "start": "" }')
    expect(await readStartConfig(dir)).toBeNull()
    await writeFile(join(dir, '.forge/start.json'), 'not json')
    expect(await readStartConfig(dir)).toBeNull()
  })

  it('knows the install tool from the lockfile', async () => {
    const dir = await temp()
    expect(await lockfileManager(dir)).toBeNull()
    await writeFile(join(dir, 'yarn.lock'), '')
    expect(await lockfileManager(dir)).toBe('yarn')
  })
})
