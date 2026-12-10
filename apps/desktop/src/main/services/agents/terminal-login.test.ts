import { describe, expect, it } from 'vitest'
import { execFileSync } from 'child_process'
import {
  appleString,
  cmdScript,
  copyableCommand,
  loginArgs,
  passedEnv,
  posixScript,
  shq,
  terminalLaunch
} from './terminal-login'

describe('sign in in a terminal', () => {
  it("runs each program's own login", () => {
    expect(loginArgs('claude')).toEqual(['auth', 'login', '--claudeai'])
    expect(loginArgs('codex')).toEqual(['login', '--device-auth'])
  })

  it('passes only the config folders and PATH, never keys', () => {
    expect(
      passedEnv({
        PATH: '/bin',
        CLAUDE_CONFIG_DIR: '/c',
        ANTHROPIC_API_KEY: 'x',
        OPENAI_API_KEY: 'y',
        HOME: '/h'
      })
    ).toEqual({ PATH: '/bin', CLAUDE_CONFIG_DIR: '/c' })
  })

  it.skipIf(process.platform === 'win32')('quotes any value safely for sh', () => {
    const nasty = `/Users/o'neil/My Apps/$(rm -rf ~)/claude`
    const script = posixScript(nasty, ['auth', 'login'], { CLAUDE_CONFIG_DIR: `/a b/'c'` }, false)
    // sh -n parses without running; the echoed values come back exactly.
    expect(() => execFileSync('/bin/sh', ['-n', '-c', script])).not.toThrow()
    const echoed = execFileSync('/bin/sh', ['-c', `printf '%s\\n' ${shq(nasty)}`]).toString()
    expect(echoed).toBe(`${nasty}\n`)
    expect(script).toContain(`export CLAUDE_CONFIG_DIR='/a b/'\\''c'\\'''`)
    expect(script).not.toContain('read _')
    expect(posixScript('/x', [], {}, true)).toContain('read _')
  })

  it('escapes quotes and backslashes for AppleScript', () => {
    expect(appleString(`a "b" \\c`)).toBe(`"a \\"b\\" \\\\c"`)
    const launch = terminalLaunch('darwin', `/tmp/x "y"/sign-in.sh`)!
    expect(launch.file).toBe('/usr/bin/osascript')
    expect(launch.args[1]).toBe(
      `tell application "Terminal" to do script "/bin/sh '/tmp/x \\"y\\"/sign-in.sh'"`
    )
  })

  it('writes a Windows batch file, refusing values it cannot quote', () => {
    const ok = cmdScript('C:\\Forge\\claude.exe', ['auth', 'login'], {
      CLAUDE_CONFIG_DIR: 'C:\\Users\\A & B\\c'
    })!
    expect(ok).toContain('set "CLAUDE_CONFIG_DIR=C:\\Users\\A & B\\c"\r\n')
    expect(ok).toContain('"C:\\Forge\\claude.exe" auth login\r\n')
    expect(cmdScript('C:\\a"b\\claude.exe', [], {})).toBeNull()
    expect(cmdScript('C:\\claude.exe', [], { CODEX_HOME: '%USERPROFILE%' })).toBeNull()
    const win = terminalLaunch('win32', 'C:\\Temp\\forge-login-1\\sign-in.cmd')!
    expect(win).toEqual({
      file: 'cmd.exe',
      args: [
        '/d',
        '/c',
        'start',
        '"Forge sign-in"',
        'cmd.exe',
        '/k',
        '"C:\\Temp\\forge-login-1\\sign-in.cmd"'
      ],
      verbatim: true
    })
  })

  it('picks the first Linux terminal found, or none', () => {
    expect(terminalLaunch('linux', '/t/s.sh', ['xterm', 'gnome-terminal'])).toEqual({
      file: 'gnome-terminal',
      args: ['--', 'sh', '/t/s.sh']
    })
    expect(terminalLaunch('linux', '/t/s.sh', [])).toBeNull()
  })

  it('shows a command to copy without PATH', () => {
    expect(
      copyableCommand('/a b/codex', ['login'], { PATH: '/bin', CODEX_HOME: '/h' }, false)
    ).toBe(`CODEX_HOME='/h' '/a b/codex' login`)
    expect(copyableCommand('C:\\c.exe', ['login'], { PATH: 'x', CODEX_HOME: 'C:\\h' }, true)).toBe(
      `set "CODEX_HOME=C:\\h" && "C:\\c.exe" login`
    )
  })
})
