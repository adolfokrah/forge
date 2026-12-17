import { describeHarness, fakeModel } from '../../testing'
import { defineSdkHarness } from './define'

// A harness made from nothing but a model stream passes the whole conformance suite.
const fake = defineSdkHarness({
  id: 'fake-sdk',
  meta: {
    product: 'Fake API',
    name: 'Fake API',
    planName: 'Fake',
    maker: 'Fake',
    bills: 'your Fake key',
    about: 'A stand-in for tests.',
    signInLabel: 'Add a key',
    signedOutText: 'Add your key.',
    tile: '<svg xmlns="http://www.w3.org/2000/svg"/>'
  },
  can: { slashCommands: false, projectNotes: false },
  detect: async () => ({
    id: 'fake-sdk',
    installed: true,
    path: '',
    version: null,
    loggedIn: true,
    account: null,
    plan: null
  }),
  models: async () => [],
  stream: () => fakeModel
})

describeHarness(fake, { program: () => ({ bin: '', env: process.env }) })
