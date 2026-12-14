import { execFileSync } from 'child_process'
import { mkdtemp, readFile, rm, stat, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { delimiter, join } from 'path'
import { afterEach, describe, expect, it } from 'vitest'
import { shq } from '../terminal-login'
import { accountPickerEnv, openerScript } from './account-picker'

const dirs: string[] = []

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((d) => rm(d, { recursive: true, force: true })))
})

/** A browser opener that records what it was asked to open. */
async function opener(): Promise<{ shim: string; log: string }> {
  const dir = await mkdtemp(join(tmpdir(), 'forge-google-account-test-'))
  dirs.push(dir)
  const log = join(dir, 'opened.txt')
  const real = join(dir, 'real-open')
  await writeFile(real, `#!/bin/sh\nprintf '%s\\n' "$@" > ${shq(log)}\n`, { mode: 0o700 })
  const shim = join(dir, 'open')
  await writeFile(shim, openerScript(real), { mode: 0o700 })
  return { shim, log }
}

describe('the Google account picker', () => {
  it.skipIf(process.platform === 'win32')(
    'asks which account to use, then opens the URL',
    async () => {
      const { shim, log } = await opener()
      const url =
        'https://accounts.google.com/o/oauth2/auth?client_id=x&prompt=consent&redirect_uri=http%3A%2F%2Flocalhost%3A1234%2Fauth%2Fcallback'
      execFileSync(shim, [url])
      expect((await readFile(log, 'utf8')).trim()).toBe(
        url.replace('prompt=consent', 'prompt=consent%20select_account')
      )
    }
  )

  it.skipIf(process.platform === 'win32')('leaves other browser openings alone', async () => {
    const { shim, log } = await opener()
    execFileSync(shim, ['-a', 'Safari', 'https://example.com'])
    expect((await readFile(log, 'utf8')).trim().split('\n')).toEqual([
      '-a',
      'Safari',
      'https://example.com'
    ])
  })

  it.skipIf(process.platform === 'win32')(
    'keeps another prompt value alongside account selection',
    async () => {
      const { shim, log } = await opener()
      const url = 'https://accounts.google.com/o/oauth2/auth?client_id=x&prompt=login&state=y'
      execFileSync(shim, [url])
      expect((await readFile(log, 'utf8')).trim()).toBe(
        url.replace('prompt=login', 'prompt=login%20select_account')
      )
    }
  )

  it.skipIf(process.platform === 'win32')(
    'wraps the browser commands it finds and cleans them up',
    async () => {
      const picker = await accountPickerEnv({ PATH: '/usr/bin' }, 'linux', async (name) =>
        name === 'xdg-open' ? '/usr/bin/xdg-open' : null
      )
      expect(picker).not.toBeNull()
      const dir = picker!.env.PATH!.split(delimiter)[0]
      await stat(join(dir, 'xdg-open'))
      await picker!.cleanup()
      await expect(stat(dir)).rejects.toThrow()
    }
  )

  it('does nothing where it has no browser opener in PATH', async () => {
    expect(await accountPickerEnv({ PATH: '/usr/bin' }, 'win32', async () => '/x')).toBeNull()
  })
})
