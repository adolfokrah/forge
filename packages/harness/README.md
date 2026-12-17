# @forge/harness

The standard every AI helper in Forge plugs into. A **harness** connects one AI — a
coding agent CLI (Claude Code, Codex), an ACP agent (Antigravity, DeepSeek, OpenCode,
Grok…) or, later, a model SDK — to Forge's chat.

You don't need to read Forge's code to add one. This package is the whole contract:

- Forge gives your harness a **turn**: the message and everything needed to answer it.
- Your harness runs it with its AI and streams back **events**.
- Forge does the rest: the chat, cards, steps, versions, previews and settings.

The package imports nothing from Forge (a test enforces it), and a harness imports only
from here.

## Add a harness in four steps

1. **Copy the template.** Copy `template/` to
   `apps/desktop/src/main/services/agents/<id>/`.
2. **Fill it in.** Set `id`, `meta`, `can` and how the agent starts. For an ACP agent
   that's a spec for `defineAcpHarness`, about 30 lines (see "Kits").
3. **Prove it.** Run `pnpm test <id>`. The conformance suite runs your harness
   against a stand-in for its AI. Every check must pass.
4. **List it.** Add your harness to `HARNESSES` in
   `apps/desktop/src/main/services/agents/harnesses.ts`.

## The contract

```ts
import type { Harness, Turn, HarnessEvent } from '@forge/harness'
```

### `Harness`

| Field                      | What it is                                                                          |
| -------------------------- | ----------------------------------------------------------------------------------- |
| `id`                       | Stable id, saved with chats. Never change it once shipped.                          |
| `meta.product`             | The name people know it by: "Claude", "ChatGPT (Codex)", "Gemini".                  |
| `can`                      | What it supports (below). Forge works around what it doesn't.                       |
| `detect(env)`              | Whether it's installed and signed in (`installed`, `path`, `version`, `loggedIn`…). |
| `models(status)`           | Its entries for the model picker, its own default first.                            |
| `checkProgram(program)`    | Optional. Why the program can't run a turn, in plain words, or `null`.              |
| `run(turn, program, host)` | Runs one turn. Returns `{ done, cancel }`.                                          |

`program` is the binary Forge found or installed for this harness, with its environment
(`bin`, `env`, and `launcher` for a script the binary runs). `host.spawn` starts a
process the way Forge does on each OS; use it instead of `child_process` directly.

### `can`

| Capability      | `true`                                  | `false`                                      |
| --------------- | --------------------------------------- | -------------------------------------------- |
| `slashCommands` | `/name` runs a skill itself.            | Forge rewrites it as "Use the name skill…".  |
| `projectNotes`  | Reads the project's `AGENTS.md` itself. | Forge adds the notes to `turn.instructions`. |

### `Turn`: what Forge hands you

Everything is already prepared. Don't build prompts or read the project yourself.

| Field               | Use it as                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| `cwd`               | The project folder (absolute). The AI works here.                                                           |
| `prompt`            | The message, with Forge's notes. Send as is.                                                                |
| `images`            | Absolute paths of attached images. Send them natively if the AI takes images.                               |
| `recap`             | Put before `prompt` when you **start a new** conversation.                                                  |
| `missed`            | Put before `prompt` when you **resume** a conversation.                                                     |
| `instructions`      | The system prompt for the conversation.                                                                     |
| `model`, `effort`   | From your harness's model list; map `effort` (`low`, `medium`, `high`) onto the AI's levels.                |
| `sessionId`         | Resume this conversation if you can; if it's gone, start fresh (with `recap`).                              |
| `planFirst`         | Show a plan for approval before changing anything (`ask` a `plan` prompt).                                  |
| `permissions`       | `ask`: ask before acting. `auto`: allow routine actions. `skip`: never ask.                                 |
| `tools.mcp`         | Remote MCP servers to give the AI. Keys never go on a command line or into the environment commands run in. |
| `tools.alwaysTools` | MCP tools that run without asking, as `mcp__<server>__<tool>`.                                              |
| `tools.skillRoots`  | Folders of `<name>/SKILL.md` skills to give the AI.                                                         |
| `tools.pluginDirs`  | The same skills as Claude plugin folders.                                                                   |
| `forgePluginDir`    | Forge's own skills (its `skills/` folder holds `<name>/SKILL.md`).                                          |
| `otherProjects`     | The person's other projects. Commands the AI runs must not reach them.                                      |
| `ask(prompt)`       | Ask the person something (see below). Resolves with the answer, or `null` if the turn stopped.              |
| `onEvent(event)`    | Stream what happens.                                                                                        |

### Events: what you stream back

| Event                               | When                                                                                                                          |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `{ type: 'session', sessionId }`    | Once you know the conversation's id (Forge saves it for `turn.sessionId` next time).                                          |
| `{ type: 'text', delta }`           | The AI's reply, as it's written.                                                                                              |
| `{ type: 'thinking', delta }`       | Its reasoning, if it shares any.                                                                                              |
| `{ type: 'step-start', step }`      | It starts an action. `step.label` in plain words for non-developers ("Change index.html"), `step.detail` the path or command. |
| `{ type: 'step-output', id, text }` | What a command printed (the tail).                                                                                            |
| `{ type: 'step-end', id, ok }`      | The action finished.                                                                                                          |
| `{ type: 'todos', items }`          | Its to-do list changed.                                                                                                       |
| `{ type: 'file-draft', draft }`     | Optional: a file being written, before it's saved.                                                                            |
| `{ type: 'image-saved', path }`     | Optional: an image it saved outside the project.                                                                              |
| `{ type: 'done', ok, message }`     | **Always last, exactly once.** `message` explains a failure in plain words ("Stopped." when cancelled).                       |

Forge adds `prompt`, `prompt-resolved`, `quiet` and `media` itself. Don't send them.

### Prompts: asking the person

`turn.ask` shows a card in chat:

- `{ kind: 'permission', title, detail }`: "may I?" Answers `allow`, `always` or `deny`.
  With `permissions: 'skip'` or `'auto'` you normally don't ask; Forge also answers
  `allow` itself in `skip`.
- `{ kind: 'question', questions }`: the AI's own multiple-choice questions.
- `{ kind: 'plan', plan }`: a plan to approve. Answers `approve`, with optional `feedback`.

## Kits

### ACP (`@forge/harness/kits/acp`)

For any agent that speaks the [Agent Client Protocol](https://agentclientprotocol.com).
`defineAcpHarness` turns a short spec into a full harness. The kit handles:

- sessions, and resume with a fresh-session fallback;
- `recap`, `missed` and `instructions`;
- plan first;
- permission cards;
- MCP servers;
- streaming text, steps, output and to-dos;
- cancel.

```ts
export const myHarness = defineAcpHarness({
  id: 'my-agent',
  meta: { product: 'My Agent' },
  can: { slashCommands: true, projectNotes: true },
  binary: 'my-agent',
  models: async (status) => [
    {
      id: 'default',
      label: 'My Agent',
      family: 'my-agent',
      agent: 'my-agent',
      available: status.installed,
      note: status.installed ? null : 'Install My Agent first.'
    }
  ],
  agent: {
    name: 'My Agent'
    // If the agent takes extra system prompt in session/new's _meta, say how:
    // instructionsMeta: (text) => ({ myAgent: { systemPrompt: { append: text } } }),
    // Without it, instructions go with the first message of each new session.
  },
  args: () => ['acp'],
  env: () => ({ MY_AGENT_TELEMETRY: '0' }),
  applyOptions: async (client, session, turn) => {
    await client.setConfigOption(session.sessionId, 'model', turn.model).catch(() => {})
  }
})
```

Lower-level pieces, for an agent that needs more control (Antigravity stages its skills,
DeepSeek routes its account), are also exported:

- `runAcpTurn`: the turn loop.
- `AcpClient`: JSON-RPC over stdio.
- `answerPermission`, `mcpServersFor`, `stepFor`, `todosFor`.

### Plan first (`@forge/harness/kits/plan`)

`PLAN_ONLY` and `BUILD_PLAN`, for harnesses without a plan mode of their own.

## Testing (`@forge/harness/testing`)

- `describeHarness(harness, { program })` registers the conformance suite:
  - answers a message;
  - asks before a tool;
  - respects a refusal;
  - skips asking;
  - stops when cancelled;
  - recovers a lost session;
  - plans first.
- `FAKE_ACP_AGENT` is a stand-in ACP agent. Run it as `node -e FAKE_ACP_AGENT`, or
  write it to an executable file when your harness adds its own arguments (see
  `template/harness.test.ts`). It answers messages containing `USE_TOOL` (a tool
  behind a permission) and `WAIT` (never ends).
- For another protocol, write a stand-in that answers the same messages, and pass it
  as `program`.
- `fakeTurn` and `checkTurnEvents` are for your own tests.

## Rules

- Import only from `@forge/harness` and Node's own modules.
- Never write UI text except `meta.product`, step labels, and `done` messages, all in
  plain words for non-developers.
- Never put keys on a command line or into the environment the AI's commands inherit.
- Never load the project's own agent config (hooks, MCP servers, allow rules) without
  Forge's say: a repo someone clones must not be able to run code or widen permissions.
- `done` is always the last event, exactly once, including on cancel and on crash.
