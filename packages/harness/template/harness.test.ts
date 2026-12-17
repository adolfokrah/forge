// The conformance suite, against a stand-in for the agent. For an ACP agent the
// standard's FAKE_ACP_AGENT is enough; run it the way the harness starts its agent.

import { chmod, mkdtemp, writeFile } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { describeHarness, FAKE_ACP_AGENT } from '@forge/harness/testing'
import { opencodeHarness } from './harness'

describeHarness(opencodeHarness, {
  program: async () => {
    const dir = await mkdtemp(join(tmpdir(), 'fake-opencode-'))
    const bin = join(dir, 'opencode')
    await writeFile(bin, `#!${process.execPath}\n${FAKE_ACP_AGENT}`)
    await chmod(bin, 0o755)
    return { bin, env: process.env }
  }
})
