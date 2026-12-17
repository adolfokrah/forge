// The conformance suite, with the standard's stand-in model instead of the real API.

import { defineSdkHarness } from '@forge/harness/kits/sdk'
import { describeHarness, fakeModel } from '@forge/harness/testing'
import { openRouterSpec } from './harness'

describeHarness(defineSdkHarness({ ...openRouterSpec, stream: () => fakeModel }), {
  program: () => ({ bin: '', env: process.env })
})
