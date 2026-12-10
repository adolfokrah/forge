import { afterEach, describe, expect, it } from 'vitest'
import { mkdtemp, rm, writeFile } from 'fs/promises'
import { createServer, type Server } from 'net'
import { tmpdir } from 'os'
import { join } from 'path'
import { choosePort, projectPort, withPort } from './port'

const dirs: string[] = []
const servers: Server[] = []

async function project(files: Record<string, string>): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-port-'))
  dirs.push(dir)
  for (const [name, text] of Object.entries(files)) await writeFile(join(dir, name), text)
  return dir
}

function listen(port = 0): Promise<number> {
  return new Promise((resolve) => {
    const srv = createServer()
    servers.push(srv)
    srv.listen(port, '127.0.0.1', () => resolve((srv.address() as { port: number }).port))
  })
}

afterEach(async () => {
  for (const srv of servers.splice(0)) srv.close()
  for (const dir of dirs.splice(0)) await rm(dir, { recursive: true, force: true })
})

describe('projectPort', () => {
  it('reads the port from the Vite config', async () => {
    const dir = await project({ 'vite.config.ts': 'export default { server: { port: 4321 } }' })
    expect(await projectPort(dir)).toBe(4321)
  })

  it('reads a --port flag from the dev script', async () => {
    const dir = await project({
      'package.json': JSON.stringify({ scripts: { dev: 'next dev --port 3100' } })
    })
    expect(await projectPort(dir)).toBe(3100)
  })

  it('reads PORT from the env file', async () => {
    const dir = await project({ 'package.json': '{}', '.env.local': 'PORT=4800\n' })
    expect(await projectPort(dir)).toBe(4800)
  })

  it("falls back to the tool's usual port", async () => {
    expect(
      await projectPort(
        await project({ 'package.json': JSON.stringify({ devDependencies: { vite: '7' } }) })
      )
    ).toBe(5173)
    expect(
      await projectPort(
        await project({ 'package.json': JSON.stringify({ dependencies: { next: '16' } }) })
      )
    ).toBe(3000)
  })

  it('has no opinion for an unknown project, and ignores privileged ports', async () => {
    expect(await projectPort(await project({ 'package.json': '{}' }))).toBeNull()
    expect(
      await projectPort(
        await project({ 'vite.config.js': 'export default { server: { port: 80 } }' })
      )
    ).toBeNull()
  })
})

describe('choosePort', () => {
  it("uses the project's port when it's free", async () => {
    const free = await listen()
    servers.pop()?.close()
    await new Promise((r) => setTimeout(r, 50))
    const dir = await project({ 'vite.config.ts': `export default { server: { port: ${free} } }` })
    expect(await choosePort(dir, new Set())).toBe(free)
  })

  it('picks another port when something already listens on it', async () => {
    const busy = await listen()
    const dir = await project({ 'vite.config.ts': `export default { server: { port: ${busy} } }` })
    expect(await choosePort(dir, new Set())).not.toBe(busy)
  })

  it('picks another port when another Forge preview uses it', async () => {
    const dir = await project({ 'vite.config.ts': 'export default { server: { port: 4999 } }' })
    expect(await choosePort(dir, new Set([4999]))).not.toBe(4999)
  })
})

describe('start commands', () => {
  it('fill in the port themselves, so they work in Windows’ cmd.exe too', () => {
    expect(withPort('npm run dev -- --host $HOST --port $PORT', 5173)).toBe(
      'npm run dev -- --host 127.0.0.1 --port 5173'
    )
    expect(withPort('php -S 127.0.0.1:${PORT}', 8000)).toBe('php -S 127.0.0.1:8000')
    expect(withPort('serve -l %PORT%', 3000)).toBe('serve -l 3000')
    expect(withPort('echo $PORTAL', 1)).toBe('echo $PORTAL')
  })
})
