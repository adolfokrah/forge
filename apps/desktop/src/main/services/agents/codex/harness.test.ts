import { chmod, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describe, vi } from 'vitest'
import { describeHarness } from '@forge/harness/testing'
import { FAKE_CODEX } from './fake-codex'

// Codex's harness against the standard's conformance suite, with a stand-in `codex`
// that speaks the app-server protocol.
vi.mock('electron', () => ({ app: { getVersion: () => '0.0.0' } }))
const { codexHarness } = await import('./harness')

const fakeCodex = async (): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), 'forge-fake-codex-'))
  const bin = join(dir, 'codex')
  await writeFile(bin, `#!${process.execPath}\n${FAKE_CODEX}`)
  await chmod(bin, 0o755)
  return bin
}

if (process.platform === 'win32') describe.skip('the codex harness (POSIX only)', () => {})
else
  describeHarness(codexHarness, {
    program: async () => ({ bin: await fakeCodex(), env: process.env }),
    // "Always ask" sends approvals to the person (auto mode has Codex's reviewer decide).
    turn: { permissions: 'ask' }
  })
