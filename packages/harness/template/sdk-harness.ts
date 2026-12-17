// A new harness for a model API, on the SDK kit: Forge runs the agent (conversation,
// file and command tools, MCP tools, permissions, plan first). Copy to
// apps/desktop/src/main/services/agents/<id>/harness.ts, fill in, and list it in
// apps/desktop/src/main/services/agents/harnesses.ts. Import only from @forge/harness.
//
// The example is OpenRouter, through the ready-made OpenAI-compatible stream. See README.md.

import { defineSdkHarness, openAiCompatible, type SdkHarnessSpec } from '@forge/harness/kits/sdk'

/** The spec on its own, so its test can swap the stream for a stand-in model. */
export const openRouterSpec: SdkHarnessSpec<'openrouter'> = {
  // Saved with chats: never change it once shipped.
  id: 'openrouter',
  meta: {
    product: 'OpenRouter',
    name: 'OpenRouter',
    planName: 'OpenRouter',
    maker: 'OpenRouter',
    bills: 'your OpenRouter credits',
    about: 'Builds with any model on OpenRouter, billed to your OpenRouter key.',
    signInLabel: 'Add your OpenRouter key',
    signedOutText: 'Set OPENROUTER_API_KEY to use it.',
    tile: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6"/></svg>'
  },
  // A model API runs no "/" commands and reads no project notes: Forge adds both.
  can: { slashCommands: false, projectNotes: false },
  // Usable when the key is set.
  detect: async (env) =>
    env.OPENROUTER_API_KEY
      ? {
          id: 'openrouter',
          installed: true,
          path: '',
          version: null,
          loggedIn: true,
          account: null,
          plan: null
        }
      : { id: 'openrouter', installed: false },
  models: async (status) => [
    {
      id: 'anthropic/claude-sonnet-5-5',
      label: 'Claude Sonnet (OpenRouter)',
      family: 'claude',
      agent: 'openrouter',
      available: status.installed,
      note: status.installed ? null : 'Set OPENROUTER_API_KEY to use it.'
    }
  ],
  stream: (env) =>
    openAiCompatible({
      baseUrl: 'https://openrouter.ai/api/v1',
      apiKey: env.OPENROUTER_API_KEY ?? null
    })
}

export const openRouterHarness = defineSdkHarness(openRouterSpec)
