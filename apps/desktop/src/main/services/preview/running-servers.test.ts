import { describe, expect, it } from 'vitest'
import {
  commandLineIn,
  insideFolder,
  runsSiteFrom,
  isLocalHost,
  parseLsofCwds,
  parseLsofListeners,
  parseNetstat
} from './running-servers'

describe('reading the list of running servers', () => {
  it('reads lsof listeners, one process with several sockets', () => {
    const out = 'p4321\nn127.0.0.1:5173\nn[::1]:5173\np99\nn*:3000\np7\nn192.168.1.20:8080\n'
    expect(parseLsofListeners(out)).toEqual([
      { pid: 4321, host: '127.0.0.1', port: 5173 },
      { pid: 4321, host: '[::1]', port: 5173 },
      { pid: 99, host: '*', port: 3000 },
      { pid: 7, host: '192.168.1.20', port: 8080 }
    ])
  })

  it('reads lsof working folders', () => {
    const out = 'p4321\nfcwd\nn/Users/a/Forge/shop\np99\nfcwd\nn/Users/a/other\n'
    expect(parseLsofCwds(out)).toEqual(
      new Map([
        [4321, '/Users/a/Forge/shop'],
        [99, '/Users/a/other']
      ])
    )
  })

  it('reads Windows netstat, keeping only listening sockets', () => {
    const out = [
      'Active Connections',
      '',
      '  Proto  Local Address          Foreign Address        State           PID',
      '  TCP    127.0.0.1:5173         0.0.0.0:0              LISTENING       1234',
      '  TCP    [::1]:3000             [::]:0                 LISTENING       88',
      '  TCP    127.0.0.1:5173         127.0.0.1:61000        ESTABLISHED     1234'
    ].join('\r\n')
    expect(parseNetstat(out)).toEqual([
      { host: '127.0.0.1', port: 5173, pid: 1234 },
      { host: '[::1]', port: 3000, pid: 88 }
    ])
  })

  it('only counts addresses on this computer', () => {
    for (const h of ['127.0.0.1', '[::1]', '*', 'localhost', '0.0.0.0', '[::]'])
      expect(isLocalHost(h)).toBe(true)
    expect(isLocalHost('192.168.1.20')).toBe(false)
  })
})

describe('matching the project folder', () => {
  it('accepts the folder and folders inside it', () => {
    expect(insideFolder('/a/shop', '/a/shop')).toBe(true)
    expect(insideFolder('/a/shop/apps/web', '/a/shop')).toBe(true)
  })
  it('rejects a sibling that only shares the start of the name', () => {
    expect(insideFolder('/a/shop-old', '/a/shop')).toBe(false)
    expect(insideFolder('/a', '/a/shop')).toBe(false)
  })
  it('on Windows, finds the folder in a command line but not a look-alike', () => {
    const line =
      '"C:\\Program Files\\nodejs\\node.exe" C:\\Users\\a\\shop\\node_modules\\vite\\bin\\vite.js'
    expect(commandLineIn(line, 'C:\\Users\\a\\shop')).toBe(true)
    expect(commandLineIn(line.replace('\\shop\\', '\\shop-old\\'), 'C:\\Users\\a\\shop')).toBe(
      false
    )
    // A sibling folder whose name starts the same, quoted because of its space.
    expect(commandLineIn('node "C:\\Users\\a\\shop old\\server.js"', 'C:\\Users\\a\\shop')).toBe(
      false
    )
  })
})

describe('runsSiteFrom', () => {
  it("never takes Forge's own tools in .forge for the site", () => {
    expect(runsSiteFrom('/a/shop', '/a/shop')).toBe(true)
    expect(runsSiteFrom('/a/shop/apps/web', '/a/shop')).toBe(true)
    expect(runsSiteFrom('/a/shop/.forge/motion/launch-film', '/a/shop')).toBe(false)
    expect(runsSiteFrom('/b/other', '/a/shop')).toBe(false)
  })
})
