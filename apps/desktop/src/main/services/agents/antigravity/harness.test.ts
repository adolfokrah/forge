import { chmod, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe } from 'vitest'
import { describeHarness, FAKE_ACP_AGENT } from '@forge/harness/testing'
import { antigravityHarness } from './harness'

// Antigravity's harness against the standard's conformance suite, with a stand-in
// `agy` (it's started with `acp …` arguments, so it's an executable script).
const fakeAgy = async (): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), 'forge-fake-agy-'))
  const bin = join(dir, 'agy')
  await writeFile(bin, `#!${process.execPath}\n${FAKE_ACP_AGENT}`)
  await chmod(bin, 0o755)
  return bin
}

if (process.platform === 'win32') describe.skip('the antigravity harness (POSIX only)', () => {})
else
  describeHarness(antigravityHarness, {
    program: async () => ({ bin: await fakeAgy(), env: process.env })
  })
