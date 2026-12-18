import { describe, expect, it } from 'vitest'
import { defaultShell, nextTerminalName, programLaunch, withOutput } from './naming'

describe('nextTerminalName', () => {
  it('numbers terminals from the second one, reusing freed names', () => {
    expect(nextTerminalName([])).toBe('Terminal')
    expect(nextTerminalName(['Terminal'])).toBe('Terminal 2')
    expect(nextTerminalName(['Terminal', 'Terminal 2'])).toBe('Terminal 3')
    expect(nextTerminalName(['Terminal 2'])).toBe('Terminal')
    expect(nextTerminalName(['Terminal', 'Terminal 3'])).toBe('Terminal 2')
  })
})

describe('defaultShell', () => {
  it("starts the person's own shell as a login shell", () => {
    expect(defaultShell('darwin', { SHELL: '/opt/homebrew/bin/fish' })).toEqual({
      file: '/opt/homebrew/bin/fish',
      args: ['-l']
    })
    expect(defaultShell('darwin', {})).toEqual({ file: '/bin/zsh', args: ['-l'] })
    expect(defaultShell('linux', {})).toEqual({ file: '/bin/bash', args: ['-l'] })
  })

  it('uses PowerShell on Windows', () => {
    expect(defaultShell('win32', { SHELL: '/bin/zsh' }).file).toBe('powershell.exe')
  })
})

describe('programLaunch', () => {
  it("runs npm's Windows wrappers through cmd.exe, quoting paths with spaces", () => {
    expect(programLaunch('win32', 'C:\\Program Files\\claude.cmd', ['auth', 'login'])).toEqual({
      file: 'cmd.exe',
      args: ['/d', '/s', '/c', '"C:\\Program Files\\claude.cmd" auth login']
    })
  })

  it('starts other programs as they are', () => {
    expect(programLaunch('darwin', '/usr/local/bin/codex', ['login'])).toEqual({
      file: '/usr/local/bin/codex',
      args: ['login']
    })
    expect(programLaunch('win32', 'C:\\codex.exe', ['login']).file).toBe('C:\\codex.exe')
  })
})

describe('withOutput', () => {
  it('keeps only the latest output', () => {
    expect(withOutput('abc', 'def', 4)).toBe('cdef')
    expect(withOutput('', 'hi', 4)).toBe('hi')
  })
})
