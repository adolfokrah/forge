import { mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { accountSignedIn, hasAccountGrant, signOutDeepSeek, webUrlFrom } from './signin'

describe('the DeepSeek sign-in', () => {
  it('reads the tokenized address the Web UI prints', () => {
    expect(webUrlFrom('dsh web: http://127.0.0.1:4599/?token=abc')).toBe(
      'http://127.0.0.1:4599/?token=abc'
    )
    expect(webUrlFrom('listening on http://127.0.0.1:4599/')).toBeNull()
  })

  it('signs out by removing the harness account credentials', async () => {
    const home = await mkdtemp(join(tmpdir(), 'forge-dsh-signout-'))
    await writeFile(
      join(home, '.credentials.yaml'),
      'version: 1\nrecords:\n  deepseek-account-platform/default:\n    kind: grant\n'
    )
    expect(await accountSignedIn(home)).toBe(true)
    await signOutDeepSeek(home)
    expect(await accountSignedIn(home)).toBe(false)
  })

  it('finds the account grant among the harness credentials', () => {
    const signedIn = [
      'version: 1',
      'records:',
      '  deepseek-account-platform/default:',
      '    kind: grant',
      '    payload:',
      '      token: secret'
    ].join('\n')
    expect(hasAccountGrant(signedIn)).toBe(true)
    expect(
      hasAccountGrant(
        ['version: 1', 'records:', '  client-connection/browser-session:', '    kind: grant'].join(
          '\n'
        )
      )
    ).toBe(false)
  })
})

// Opt-in: DSH_LIVE_HOME=/signed-in/home pnpm test.
const liveHome = process.env.DSH_LIVE_HOME
describe.skipIf(!liveHome)('the DeepSeek sign-in, live', () => {
  it('sees the grant only in a signed-in harness home', async () => {
    const fresh = await mkdtemp(join(tmpdir(), 'forge-dsh-fresh-'))
    expect(await accountSignedIn(fresh)).toBe(false)
    expect(await accountSignedIn(liveHome!)).toBe(true)
  })
})
