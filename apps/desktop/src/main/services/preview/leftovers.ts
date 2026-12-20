import { execFileSync } from 'child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { forgeHome } from '../projects/paths'
import { killTree, processCommand } from '../../lib/platform'

// Preview servers run in their own process group so they can be stopped as a
// whole. If Forge is force-quit or crashes, they outlive it and the next start
// of the same project collides with them. Forge writes down each one it starts
// and, on launch, stops any still running from before.

const file = (): string => join(forgeHome(), 'runtime', 'previews.json')

/** `owner`: the Forge that started it. A second Forge (a dev build run from inside Forge)
 * shares this list, so only entries whose Forge is gone are leftovers. */
type Entry = { pid: number; dir: string; owner?: number }

function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0)
    return true
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === 'EPERM'
  }
}

function read(): Entry[] {
  try {
    return JSON.parse(readFileSync(file(), 'utf-8')) as Entry[]
  } catch {
    return []
  }
}

function write(list: Entry[]): void {
  try {
    mkdirSync(dirname(file()), { recursive: true })
    writeFileSync(file(), JSON.stringify(list))
  } catch {
    // Only a safety net; previews work without it.
  }
}

export function remember(pid: number, dir: string): void {
  write([...read().filter((e) => e.pid !== pid), { pid, dir, owner: process.pid }])
}

export function forget(pid: number): void {
  write(read().filter((e) => e.pid !== pid))
}

/** This app's parent processes (a Forge build started by a preview runs under one). */
function ancestors(): Set<number> {
  const found = new Set<number>()
  if (process.platform === 'win32') return found
  let pid = process.ppid
  while (pid > 1 && !found.has(pid)) {
    found.add(pid)
    try {
      pid = Number(
        execFileSync('ps', ['-o', 'ppid=', '-p', String(pid)])
          .toString()
          .trim()
      )
    } catch {
      break
    }
  }
  return found
}

/** Stops preview servers left running by an earlier Forge. Returns how many. */
export function stopLeftovers(): number {
  let stopped = 0
  const kept: Entry[] = []
  const parents = ancestors()
  for (const entry of read()) {
    const { pid, owner } = entry
    // Still run by a Forge that's open: not a leftover (it may even be this app's own parent).
    if (parents.has(pid) || (owner && owner !== process.pid && isAlive(owner))) {
      kept.push(entry)
      continue
    }
    // Only a process that still looks like the one Forge started (a pid can be reused).
    const cmd = processCommand(pid)
    if (!cmd || !/\b(vite|next|astro|wrangler|npm|pnpm|yarn|bun|node|sh|cmd)\b/i.test(cmd)) continue
    killTree(pid)
    stopped++
  }
  write(kept)
  return stopped
}
