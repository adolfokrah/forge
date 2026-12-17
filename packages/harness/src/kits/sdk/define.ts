// A whole harness from a model API: say how to stream one call, and the kit runs the
// agent (conversation, tools, permissions, plan first, sessions, streaming).

import type {
  Capabilities,
  Harness,
  HarnessAccount,
  HarnessMeta,
  HarnessStatus,
  ModelChoice
} from '../../contract/harness'
import { runSdkTurn } from './loop'
import type { SdkStream } from './types'

export interface SdkHarnessSpec<Id extends string> {
  id: Id
  meta: HarnessMeta
  can: Capabilities
  /** Whether it can be used: an API key set, a local server up… */
  detect: (env: Record<string, string | undefined>) => Promise<HarnessStatus<Id>>
  /** Its models for the picker, its own default first. */
  models: (status: HarnessStatus<Id>) => Promise<ModelChoice[]>
  /** The provider call, given the environment (where API keys are). */
  stream: (env: Record<string, string | undefined>) => SdkStream
  account?: HarnessAccount
  ownsModel?: (id: string) => boolean
  readyText?: Harness<Id>['readyText']
}

/** Turns an SDK spec into a harness Forge can run. */
export function defineSdkHarness<Id extends string>(spec: SdkHarnessSpec<Id>): Harness<Id> {
  return {
    id: spec.id,
    meta: spec.meta,
    can: spec.can,
    detect: spec.detect,
    models: spec.models,
    account: spec.account,
    ownsModel: spec.ownsModel,
    readyText: spec.readyText,
    // There's no program to find: the model is called over the network.
    locate: async (env) => ({ bin: '', env }),
    run: (turn, program, host) =>
      runSdkTurn({
        name: spec.meta.product,
        log: spec.id,
        stream: spec.stream(program.env),
        turn,
        host,
        env: program.env
      })
  }
}
