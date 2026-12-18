import { chmod, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe } from 'vitest'
import { describeHarness, FAKE_ACP_AGENT } from '@forge/harness/testing'
import { opencodeHarness } from './harness'

// OpenCode's harness against the standard's conformance suite, with a stand-in
// `opencode` (it's started with `acp`, so it's an executable script).
const fakeOpencode = async (): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), 'forge-fake-opencode-'))
  const bin = join(dir, 'opencode')
  await writeFile(bin, `#!${process.execPath}\n${FAKE_ACP_AGENT}`)
  await chmod(bin, 0o755)
  return bin
}

if (process.platform === 'win32') describe.skip('the opencode harness (POSIX only)', () => {})
else
  describeHarness(opencodeHarness, {
    program: async () => ({ bin: await fakeOpencode(), env: process.env })
  })
