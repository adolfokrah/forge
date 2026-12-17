import { chmod, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, vi } from 'vitest'
import { describeHarness } from '@forge/harness/testing'
import { FAKE_CLAUDE } from './fake-claude'

// Claude Code's harness against the standard's conformance suite, with a stand-in
// `claude` that speaks its stream-json protocol.
vi.mock('electron', () => ({ BrowserWindow: { getAllWindows: () => [] } }))
const { claudeHarness } = await import('./harness')

const fakeClaude = async (): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), 'forge-fake-claude-'))
  const bin = join(dir, 'claude')
  await writeFile(bin, `#!${process.execPath}\n${FAKE_CLAUDE}`)
  await chmod(bin, 0o755)
  return bin
}

if (process.platform === 'win32') describe.skip('the claude harness (POSIX only)', () => {})
else
  describeHarness(claudeHarness, {
    program: async () => ({
      bin: await fakeClaude(),
      env: {
        ...process.env,
        CLAUDE_CONFIG_DIR: await mkdtemp(join(tmpdir(), 'forge-claude-home-'))
      }
    })
  })
