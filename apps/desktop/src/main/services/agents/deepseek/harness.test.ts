import { mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { vi } from 'vitest'
import { describeHarness, FAKE_ACP_AGENT } from '@forge/harness/testing'

// DeepSeek's harness against the standard's conformance suite: Node runs a stand-in
// launcher that speaks ACP, as it runs DeepSeek Harness's own launcher.
vi.mock('./launch', () => ({
  DSH_HOME: tmpdir(),
  runPatch: async () => join(tmpdir(), 'forge-test-patch.yml')
}))
const { deepseekHarness } = await import('./harness')

const fakeLauncher = async (): Promise<string> => {
  const dir = await mkdtemp(join(tmpdir(), 'forge-fake-dsh-'))
  const launcher = join(dir, 'bin.js')
  await writeFile(launcher, FAKE_ACP_AGENT)
  return launcher
}

describeHarness(deepseekHarness, {
  program: async () => ({ bin: process.execPath, launcher: await fakeLauncher(), env: process.env })
})
