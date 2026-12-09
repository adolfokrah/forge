import { execFileSync, spawn } from 'child_process'

// The few things that differ between macOS, Linux and Windows.

export const IS_WIN = process.platform === 'win32'
export const IS_MAC = process.platform === 'darwin'

/** Runs a command line in the system shell (sh on macOS/Linux, cmd on Windows). */
export function shellCommand(command: string): [string, string[]] {
  return IS_WIN ? ['cmd.exe', ['/d', '/s', '/c', command]] : ['/bin/sh', ['-c', command]]
}

/**
 * Options for a process Forge must be able to stop with everything it started
 * (a dev server and its children). On macOS/Linux: its own process group. On
 * Windows a new group would open a console window; taskkill /T finds children instead.
 */
export const groupOptions = IS_WIN ? { windowsHide: true } : { detached: true }

/** Stops a process and everything it started. */
export function killTree(pid: number): void {
  if (IS_WIN) {
    try {
      spawn('taskkill', ['/pid', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore' })
    } catch {
      // already gone
    }
    return
  }
  try {
    process.kill(-pid, 'SIGTERM')
  } catch {
    try {
      process.kill(pid, 'SIGTERM')
    } catch {
      // already gone
    }
  }
}

/** The command line (macOS/Linux) or program name (Windows) of a process, or null if it isn't running. */
export function processCommand(pid: number): string | null {
  try {
    if (IS_WIN) {
      // "node.exe","1234",... or "INFO: No tasks are running..."
      const out = execFileSync('tasklist', ['/FI', `PID eq ${pid}`, '/FO', 'CSV', '/NH'], {
        encoding: 'utf-8',
        windowsHide: true
      })
      const name = out.match(/^"([^"]+)"/m)?.[1]
      return name ?? null
    }
    return (
      execFileSync('ps', ['-o', 'command=', '-p', String(pid)], { encoding: 'utf-8' }).trim() ||
      null
    )
  } catch {
    return null
  }
}
