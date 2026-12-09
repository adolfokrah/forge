import { describe, expect, it, vi } from 'vitest'
import { spawn } from 'child_process'
import { mkdtempSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

const home = mkdtempSync(join(tmpdir(), 'forge-leftovers-'))
vi.mock('../projects/paths', () => ({ forgeHome: () => home }))
const { remember, forget, stopLeftovers } = await import('./leftovers')

const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

describe('leftover previews', () => {
  it('stops a preview left running by an earlier Forge', async () => {
    // A stand-in dev server in its own process group, like a real preview.
    const proc = spawn('/bin/sh', ['-c', 'sleep 30; true'], { detached: true, stdio: 'ignore' })
    remember(proc.pid!, '/tmp/site')
    expect(stopLeftovers()).toBe(1)
    await new Promise((r) => setTimeout(r, 200))
    expect(alive(proc.pid!)).toBe(false)
  })

  it('leaves previews that already stopped alone', () => {
    const proc = spawn('/bin/sh', ['-c', 'exit 0'], { detached: true, stdio: 'ignore' })
    remember(proc.pid!, '/tmp/site')
    forget(proc.pid!)
    expect(stopLeftovers()).toBe(0)
  })
})
