import { mkdirSync, readFileSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { forgeHome } from '../projects/paths'
import { killTree, processCommand } from '../../lib/platform'

// Preview servers run in their own process group so they can be stopped as a
// whole. If Forge is force-quit or crashes, they outlive it and the next start
// of the same project collides with them. Forge writes down each one it starts
// and, on launch, stops any still running from before.

const file = (): string => join(forgeHome(), 'runtime', 'previews.json')

type Entry = { pid: number; dir: string }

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
  write([...read().filter((e) => e.pid !== pid), { pid, dir }])
}

export function forget(pid: number): void {
  write(read().filter((e) => e.pid !== pid))
}

/** Stops preview servers left running by an earlier Forge. Returns how many. */
export function stopLeftovers(): number {
  let stopped = 0
  for (const { pid } of read()) {
    // Only a process that still looks like the one Forge started (a pid can be reused).
    const cmd = processCommand(pid)
    if (!cmd || !/\b(vite|next|astro|wrangler|npm|pnpm|yarn|bun|node|sh|cmd)\b/i.test(cmd)) continue
    killTree(pid)
    stopped++
  }
  write([])
  return stopped
}
