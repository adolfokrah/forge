import { describeHarness, FAKE_ACP_AGENT } from '../../testing'
import { defineAcpHarness } from './define'

// A harness built from nothing but a spec passes the whole conformance suite.
const fake = defineAcpHarness({
  id: 'fake-acp',
  meta: {
    product: 'Fake',
    name: 'Fake',
    planName: 'Fake',
    maker: 'Fake',
    bills: 'your Fake plan',
    about: 'A stand-in for tests.',
    signInLabel: 'Sign in with Fake',
    signedOutText: 'Sign in with Fake.',
    tile: '<svg xmlns="http://www.w3.org/2000/svg"/>'
  },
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
