// The small decisions about Forge's own terminals: their names, the shell they start,
// and how much of their output is kept to show again.

/** The first free name: "Terminal", then "Terminal 2", "Terminal 3"… */
export function nextTerminalName(taken: string[]): string {
  if (!taken.includes('Terminal')) return 'Terminal'
  for (let n = 2; ; n++) if (!taken.includes(`Terminal ${n}`)) return `Terminal ${n}`
}

/**
 * The person's own shell, started as a login shell so it reads their profile (PATH, aliases).
 * Windows has no login shell: PowerShell, without its banner.
 */
export function defaultShell(
  platform: NodeJS.Platform,
  env: NodeJS.ProcessEnv
): { file: string; args: string[] } {
  if (platform === 'win32') return { file: 'powershell.exe', args: ['-NoLogo'] }
  const fallback = platform === 'darwin' ? '/bin/zsh' : '/bin/bash'
  return { file: env.SHELL || fallback, args: ['-l'] }
}

/**
 * How a program runs in a terminal on Windows: a .cmd or .bat (npm's wrappers) needs
 * cmd.exe; anything else starts as it is.
 */
export function programLaunch(
  platform: NodeJS.Platform,
  bin: string,
  args: string[]
): { file: string; args: string[] } {
  if (platform === 'win32' && /\.(cmd|bat)$/i.test(bin))
    return { file: 'cmd.exe', args: ['/d', '/s', '/c', [bin, ...args].map(winQuote).join(' ')] }
  return { file: bin, args }
}

/** A cmd.exe argument in double quotes when it has spaces. */
function winQuote(value: string): string {
  return /[\s"]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

/** The last output kept per terminal, to show again when its tab comes back. */
export const SCROLLBACK_CHARS = 200_000

/** Output with new text added, keeping only the last `limit` characters. */
export function withOutput(kept: string, data: string, limit = SCROLLBACK_CHARS): string {
  const next = kept + data
  return next.length > limit ? next.slice(next.length - limit) : next
}
