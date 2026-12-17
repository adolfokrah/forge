// A new harness, for an agent that speaks ACP. Copy this folder to
// apps/desktop/src/main/services/agents/<id>/, rename, fill in, and list the harness in
// apps/desktop/src/main/services/agents/harnesses.ts. Import only from @forge/harness.
//
// The example is OpenCode (`opencode acp`). See README.md for every field.

import { defineAcpHarness } from '@forge/harness/kits/acp'

export const opencodeHarness = defineAcpHarness({
  // Saved with chats: never change it once shipped.
  id: 'opencode',
  // What people see: setup screen, settings, account menu and model picker.
  meta: {
    product: 'OpenCode',
    name: 'OpenCode',
    planName: 'OpenCode',
    maker: 'OpenCode',
    bills: 'your OpenCode providers',
    about: 'Builds with the models you connect to OpenCode. Install OpenCode to use it.',
    signInLabel: 'Sign in to OpenCode',
    signedOutText: 'Connect a provider in OpenCode first.',
    // Its square tile as SVG markup (import it with `?raw` next to this file).
    tile: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="6"/></svg>'
  },
  can: {
    // OpenCode runs `/name` commands itself.
    slashCommands: true,
    // OpenCode reads the project's AGENTS.md on its own.
    projectNotes: true
  },
  // Found on PATH by this name. Give `detect` instead to check the sign-in too.
  binary: 'opencode',
  // The picker's entries. Ask the agent for its list if it has one (`opencode models`).
  models: async (status) => [
    {
      id: 'anthropic/claude-sonnet-5-5',
      label: 'Claude Sonnet (OpenCode)',
      family: 'claude',
      agent: 'opencode',
      available: status.installed,
      note: status.installed ? null : 'Install OpenCode to use it.'
    }
  ],
  agent: {
    name: 'OpenCode'
    // No `instructionsMeta`: OpenCode gets Forge's instructions with the first message.
  },
  args: () => ['acp'],
  // Pick the turn's model on the session (ids come from the harness's model list).
  applyOptions: async (client, session, turn) => {
    await client
      .setConfigOption(session.sessionId, 'model', turn.model)
      .catch((e) => console.warn('[opencode] model option:', (e as Error).message))
  }
})
