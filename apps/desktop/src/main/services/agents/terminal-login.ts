import { spawn } from 'child_process'
import { chmod, mkdtemp, rm, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { IS_MAC, IS_WIN } from '../../lib/platform'
import { getAppSettings } from '../settings/app-settings'
import { which } from './shell-env'

// "Sign in in a terminal": for when the browser can't call the program back (Claude then
// asks for a pasted code, Codex offers a device code). Forge runs the program's own login
// in a terminal (its own, or the computer's terminal app when Settings says so), so the
// person types straight into Claude Code or Codex. Forge never sees, relays or stores a code or token: Anthropic's and
// OpenAI's own flows finish the sign-in. Forge only watches the signed-in state after.

/** The program's own login command. Codex's device code works without a browser callback. */
export function loginArgs(agent: 'claude' | 'codex'): string[] {
  return agent === 'claude' ? ['auth', 'login', '--claudeai'] : ['login', '--device-auth']
}

/** The settings the login needs from Forge's environment (which config folder, and PATH). */
const PASSED = ['PATH', 'CLAUDE_CONFIG_DIR', 'CODEX_HOME'] as const

export function passedEnv(env: NodeJS.ProcessEnv): Record<string, string> {
  const out: Record<string, string> = {}
  for (const k of PASSED) if (env[k]) out[k] = env[k]!
  return out
}

/** POSIX shell single quotes: safe for any value. */
export function shq(value: string): string {
  return `'${value.replace(/'/g, `'\\''`)}'`
}

/** A string inside an AppleScript "…" literal. */
export function appleString(value: string): string {
  return `"${value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`
}

const DONE_NOTE = 'You can close this window and go back to Forge.'

/** The shell script the macOS and Linux terminals run. */
export function posixScript(
  bin: string,
  args: string[],
  env: Record<string, string>,
  /** Some Linux terminals close as soon as the script ends. */
  waitAtEnd = !IS_MAC
): string {
  const lines = ['#!/bin/sh']
  for (const [k, v] of Object.entries(env)) lines.push(`export ${k}=${shq(v)}`)
  lines.push(`${[bin, ...args].map(shq).join(' ')}`)
  lines.push('echo', `echo ${shq(DONE_NOTE)}`)
  if (waitAtEnd) lines.push(`printf '%s' ${shq('Press Enter to close. ')}`, 'read _')
  return lines.join('\n') + '\n'
}

/**
 * The batch file Windows' terminal runs, or null when a value can't be written safely.
 * Inside "…" cmd.exe treats & | < > ^ as text; only quotes, % and line breaks can't be
 * written there, so values with those are refused (the person copies the command instead).
 */
export function cmdScript(bin: string, args: string[], env: Record<string, string>): string | null {
  if ([bin, ...args, ...Object.values(env)].some((v) => /["%\r\n]/.test(v))) return null
  const lines = ['@echo off']
  for (const [k, v] of Object.entries(env)) lines.push(`set "${k}=${v}"`)
  lines.push(`"${bin}" ${args.join(' ')}`, 'echo.', `echo ${DONE_NOTE}`)
  return lines.join('\r\n') + '\r\n'
}

/** The command shown to copy when no terminal can be opened. */
export function copyableCommand(
  bin: string,
  args: string[],
  env: Record<string, string>,
  windows = IS_WIN
): string {
  const settings = Object.entries(env).filter(([k]) => k !== 'PATH')
  if (windows)
    return [...settings.map(([k, v]) => `set "${k}=${v}" &&`), `"${bin}"`, ...args].join(' ')
  return [...settings.map(([k, v]) => `${k}=${shq(v)}`), shq(bin), ...args].join(' ')
}

/** Linux terminals to try, most generic first, and how each runs `sh <script>`. */
const LINUX_TERMINALS: [string, (script: string) => string[]][] = [
  ['x-terminal-emulator', (s) => ['-e', 'sh', s]],
  ['gnome-terminal', (s) => ['--', 'sh', s]],
  ['konsole', (s) => ['-e', 'sh', s]],
  ['xfce4-terminal', (s) => ['-x', 'sh', s]],
  ['kitty', (s) => ['sh', s]],
  ['alacritty', (s) => ['-e', 'sh', s]],
  ['xterm', (s) => ['-e', 'sh', s]]
]

/** How to open a terminal running `script` on this OS, or null when none is known. */
export function terminalLaunch(
  platform: NodeJS.Platform,
  script: string,
  /** Linux terminals found on PATH (by name). */
  available: string[] = []
): { file: string; args: string[]; verbatim?: boolean } | null {
  if (platform === 'darwin')
    return {
      file: '/usr/bin/osascript',
      args: [
        '-e',
        `tell application "Terminal" to do script ${appleString(`/bin/sh ${shq(script)}`)}`,
        '-e',
        'tell application "Terminal" to activate'
      ]
    }
  if (platform === 'win32')
    // `start` opens a new window; /k keeps it open after the login ends. The script
    // path comes from mkdtemp, so it has no quotes in it.
    return {
      file: 'cmd.exe',
      args: ['/d', '/c', 'start', '"Forge sign-in"', 'cmd.exe', '/k', `"${script}"`],
      verbatim: true
    }
  const found = LINUX_TERMINALS.find(([name]) => available.includes(name))
  return found ? { file: found[0], args: found[1](script) } : null
}

let lastDir: string | null = null

/**
 * Opens the computer's own terminal running the program's login. Returns the command to
 * copy as well, for when no terminal could be opened (opened: false).
 */
export async function openLoginTerminal(
  agent: 'claude' | 'codex',
  bin: string,
  env: NodeJS.ProcessEnv
): Promise<{ opened: boolean; command: string }> {
  const title = agent === 'claude' ? 'Sign in to Claude' : 'Sign in to ChatGPT'
  return openTerminal(bin, loginArgs(agent), env, title)
}

/**
 * Runs a program (an AI's own sign-in, say) in a terminal: Forge's own, shown over the
 * window, or the computer's terminal app when "Sign in inside Forge" is off. Returns the
 * command to copy as well, for when no terminal could be opened (opened: false).
 */
export async function openTerminal(
  bin: string,
  args: string[],
  env: NodeJS.ProcessEnv,
  /** The heading of Forge's own terminal. */
  title = 'Sign in'
): Promise<{ opened: boolean; command: string }> {
  const keep = passedEnv(env)
  const command = copyableCommand(bin, args, keep)
  if (getAppSettings().signInInForge) {
    // Loaded here: the terminal needs its native part, which tests of this file don't.
    const { runInSignInTerminal } = await import('../terminal/sessions')
    try {
      runInSignInTerminal(title, bin, args, env)
      return { opened: true, command }
    } catch {
      // Forge's terminal couldn't start: the computer's own terminal app instead.
    }
  }
  // The previous run's script is no longer needed.
  if (lastDir) await rm(lastDir, { recursive: true, force: true }).catch(() => {})
  const dir = await mkdtemp(join(tmpdir(), 'forge-login-'))
  lastDir = dir
  const text = IS_WIN ? cmdScript(bin, args, keep) : posixScript(bin, args, keep)
  if (!text) return { opened: false, command }
  const script = join(dir, IS_WIN ? 'sign-in.cmd' : 'sign-in.sh')
  await writeFile(script, text, { mode: 0o700 })
  if (!IS_WIN) await chmod(script, 0o700)

  const available: string[] = []
  if (process.platform === 'linux')
    for (const [name] of LINUX_TERMINALS) if (await which(name, env)) available.push(name)
  const launch = terminalLaunch(process.platform, script, available)
  if (!launch) return { opened: false, command }
  const opened = await new Promise<boolean>((resolve) => {
    const proc = spawn(launch.file, launch.args, {
      detached: true,
      stdio: 'ignore',
      windowsHide: false,
      windowsVerbatimArguments: launch.verbatim ?? false,
      env: { ...process.env, ...keep }
    })
    proc.once('error', () => resolve(false))
    proc.once('spawn', () => {
      proc.unref()
      resolve(true)
    })
  })
  return { opened, command }
}
