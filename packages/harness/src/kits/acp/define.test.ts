import { describeHarness, FAKE_ACP_AGENT } from '../../testing'
import { defineAcpHarness } from './define'

// A harness built from nothing but a spec passes the whole conformance suite.
const fake = defineAcpHarness({
  id: 'fake-acp',
  meta: { product: 'Fake' },
  can: { slashCommands: true, projectNotes: true },
  binary: 'fake-acp',
  models: async () => [
    {
      id: 'fake-model',
      label: 'Fake',
      family: 'fake',
      agent: 'fake-acp',
      available: true,
      note: null
    }
  ],
  agent: { name: 'Fake' },
  args: () => ['-e', FAKE_ACP_AGENT]
})

describeHarness(fake, { program: () => ({ bin: process.execPath, env: process.env }) })
