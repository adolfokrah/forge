# @forge/harness

The standard every AI helper in Forge plugs into. A **harness** connects one AI to
Forge's chat. It can be any of these:

- a coding agent CLI (Claude Code, Codex);
- an ACP agent (Antigravity, DeepSeek, OpenCode, Grok…);
- a plain model API (OpenAI-compatible, Anthropic, a local model).

You don't need to read Forge's code to add one. This package is the whole contract:

- Forge gives your harness a **turn**: the message and everything needed to answer it.
- Your harness runs it with its AI and streams back **events**.
- Forge does the rest:
  - the chat, cards, steps and versions;
  - the preview;
  - setup, settings and the account menu;
  - the model picker.

The package imports nothing from Forge, and a test enforces it. A harness imports only
from here. A lint rule stops Forge's own code from branching on an AI's id, so
everything a screen needs comes from the harness.

## Add a harness in four steps

1. **Copy a template.** In `template/`, pick `harness.ts` (an ACP agent) or
   `sdk-harness.ts` (a model API). Copy it to
   `apps/desktop/src/main/services/agents/<id>/harness.ts`, with its test and an SVG
   tile.
2. **Fill it in.** Set `id`, `meta` (what people see), `can`, and how it runs. That's a
   spec of about 40 lines for `defineAcpHarness` or `defineSdkHarness` (see "Kits").
3. **Prove it.** Run `pnpm test <id>`. The conformance suite runs your harness
   against a stand-in for its AI, and every check must pass.
4. **List it.** Add it to `HARNESSES` in
   `apps/desktop/src/main/services/agents/harnesses.ts`. Setup, Settings, the account
   menu and the model picker show it from then on.

## The contract

```ts
import type { Harness, Turn, HarnessEvent } from '@forge/harness'
```

### `Harness`

| Field                      | What it is                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------------------- |
| `id`                       | Stable id, saved with chats. Never change it once shipped.                                                |
| `meta`                     | What people see (below).                                                                                  |
| `can`                      | What it supports (below). Forge works around what it doesn't.                                             |
| `detect(env)`              | Whether it's installed and signed in (`installed`, `path`, `version`, `loggedIn`…).                       |
| `models(status)`           | Its entries for the model picker, its own default first.                                                  |
| `locate(env)`              | The program to run (`bin`, `env`, optional `launcher`), or `null` when there's none.                      |
| `install(onProgress)`      | Optional. Installs Forge's own copy, reporting `{ percent, message }`.                                    |
| `account`                  | Optional. `signIn`, `signOut`, `signInInTerminal`, and `apiKey` (`label`, `placeholder`, `set`, `clear`). |
| `readyText(status)`        | Optional. The "Ready · …" line for a signed-in harness.                                                   |
| `ownsModel(id)`            | Optional. Whether a model id is one of its own (for ids no longer listed).                                |
| `adoptModel(id, status)`   | Optional. A picker entry for one of its ids that isn't listed any more.                                   |
| `commands(cwd, env, skip)` | Optional. Its own commands and skills for the "/" menu.                                                   |
| `checkProgram(program)`    | Optional. Why the program can't run a turn, in plain words, or `null`.                                    |
| `run(turn, program, host)` | Runs one turn. Returns `{ done, cancel }`.                                                                |

`host.spawn` starts a process the way Forge does on each OS, so use it instead of
`child_process`. `host.dataDir` is a folder for the harness's own state.

### `meta`: what people see

All in plain words for non-developers.

| Field           | Example                                                                    |
| --------------- | -------------------------------------------------------------------------- |
| `product`       | "Gemini", as in "Gemini isn’t set up yet."                                 |
| `name`          | "Gemini (Antigravity)", its title in lists.                                |
| `planName`      | "Gemini", in the model picker's plans.                                     |
| `maker`         | "Google", as in "Google AI Pro · signed in".                               |
| `bills`         | "your Google plan", after a model's name.                                  |
| `about`         | What it is and what installing it means.                                   |
| `signInLabel`   | "Sign in with Google".                                                     |
| `signedOutText` | What to do when it's set up but signed out.                                |
| `tile`          | Its square brand tile as SVG markup (`import tile from './tile.svg?raw'`). |
| `required`      | Forge can't build without it. The others show as optional.                 |
| `badge`         | A tag instead of "Optional" in Setup ("Free, no account").                 |
| `serves`        | Makers whose models it runs itself (`['anthropic']`): other copies hide.   |

### `can`

| Capability      | `true`                                              | `false`                                      |
| --------------- | --------------------------------------------------- | -------------------------------------------- |
| `slashCommands` | `/name` runs a skill itself.                        | Forge rewrites it as "Use the name skill…".  |
| `projectNotes`  | Reads the project's `AGENTS.md` itself.             | Forge adds the notes to `turn.instructions`. |
| `anyModelName`  | Takes any model name; it runs ids nobody else owns. | (default)                                    |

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
| `permissions`       | `ask`: ask before running code or going online. `auto`: allow routine actions. `skip`: never ask.           |
| `tools.mcp`         | Remote MCP servers to give the AI. Keys never go on a command line or into the environment commands run in. |
| `tools.alwaysTools` | MCP tools that run without asking, as `mcp__<server>__<tool>`.                                              |
| `tools.skillRoots`  | Folders of `<name>/SKILL.md` skills to give the AI.                                                         |
| `tools.pluginDirs`  | The same skills as Claude plugin folders.                                                                   |
| `forgePluginDir`    | Forge's own skills (its `skills/` folder holds `<name>/SKILL.md`).                                          |
| `otherProjects`     | The person's other projects. Commands the AI runs must not reach them.                                      |
| `ask(prompt)`       | Ask the person something (see below). Resolves with the answer, or `null` if the turn stopped.              |
| `onEvent(event)`    | Stream what happens.                                                                                        |

### Events: what you stream back

| Event                               | When                                                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `{ type: 'session', sessionId }`    | Once you know the conversation's id (Forge saves it for `turn.sessionId` next time).                       |
| `{ type: 'text', delta }`           | The AI's reply, as it's written.                                                                           |
| `{ type: 'thinking', delta }`       | Its reasoning, if it shares any.                                                                           |
| `{ type: 'step-start', step }`      | It starts an action. `step.label` in plain words ("Change index.html"), `step.detail` the path or command. |
| `{ type: 'step-output', id, text }` | What a command printed (the tail).                                                                         |
| `{ type: 'step-end', id, ok }`      | The action finished.                                                                                       |
| `{ type: 'todos', items }`          | Its to-do list changed.                                                                                    |
| `{ type: 'file-draft', draft }`     | Optional: a file being written, before it's saved.                                                         |
| `{ type: 'image-saved', path }`     | Optional: an image it saved outside the project.                                                           |
| `{ type: 'background', tasks }`     | Optional: work the AI left running on its own (whole list each time, `[]` when it ends). See below.        |
| `{ type: 'done', ok, message }`     | **Always last, exactly once.** `message` explains a failure in plain words ("Stopped." when cancelled).    |

Forge adds `prompt`, `prompt-resolved`, `quiet` and `media` itself. Don't send them.

If the AI leaves work running when its reply ends (a background command, a helper agent),
don't send `done` and don't stop the program yet: send `background` with what still runs,
let the AI carry on when it ends, and send `done` after that. Forge keeps the reply open
until `done` arrives and your run's `done` promise settles, so a new message never starts
while your program still works.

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
- cancel;
- finding the program on PATH.

See `template/harness.ts` (OpenCode).

The spec has two parts:

- **What it is:** `id`, `meta`, `can`, `binary` (its name on PATH) and `models`.
- **How it runs:**
  - `agent.name`;
  - `agent.instructionsMeta`, when the agent takes a system prompt in `session/new`'s
    `_meta`. Without it, instructions go with each new session's first message;
  - `args`, the arguments that start ACP mode;
  - optionally `env`, `applyOptions` (model and effort on the session) and `detect`;
  - optionally `planMode`, the agent's own plan mode as a session option, used for Plan
    first (`{ configId: 'mode', plan: 'plan', build: 'build' }`);
  - optionally `sandbox`, the command that starts the agent inside a sandbox (OpenCode's
    uses macOS `sandbox-exec`), or null to start it as it is.

Attached pictures go to the agent as image content when its `initialize` reply says it
takes images.

For an agent that needs more control, the lower-level pieces are exported too.
Antigravity uses them to stage its skills, and DeepSeek to route its account:

- `runAcpTurn`: the turn loop.
- `AcpClient`: JSON-RPC over stdio.
- `answerPermission`, `mcpServersFor`, `stepFor`, `todosFor`.

### SDK (`@forge/harness/kits/sdk`)

For a model with no agent of its own: a model API, or a local model. You write one
function, `stream(request)`, that streams a single model call. Forge runs the agent
around it:

- the conversation, saved in `host.dataDir`;
- the tools: list, read, search, write and edit files inside the project (symlinks
  can't lead out), and run commands in it;
- MCP tools from `turn.tools.mcp`, called over HTTP;
- permission cards: commands and MCP tools ask in "Always ask"; reading and editing
  project files never ask;
- plan first, read-only while planning;
- streaming and cancel.

```ts
export const openRouterHarness = defineSdkHarness({
  id: 'openrouter',
  meta: { /* … */ },
  can: { slashCommands: false, projectNotes: false },
  detect: async (env) => /* installed when the key is set */,
  models: async (status) => [/* … */],
  stream: (env) =>
    openAiCompatible({ baseUrl: 'https://openrouter.ai/api/v1', apiKey: env.OPENROUTER_API_KEY ?? null })
})
```

- `openAiCompatible({ baseUrl, apiKey })` is ready-made. It covers OpenAI,
  OpenRouter, Groq, Together, DeepInfra and local servers (Ollama, LM Studio, vLLM).
- For any other API, write `stream` yourself. It gets `{ model, system, messages,
tools, effort, signal }` and yields:
  - `text` and `thinking` deltas;
  - whole `tool-call`s;
  - an `end` with its reason (`stop`, `tool`, `length` or `refusal`).

See `template/sdk-harness.ts`.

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
- **Stand-ins.** They answer by what a message says: `USE_TOOL` runs a tool behind a
  permission, and `WAIT` never ends. Use the one for your kind of harness:
  - **An ACP agent:** `FAKE_ACP_AGENT`. Run it as `node -e FAKE_ACP_AGENT`, or write it
    to an executable file when your harness adds its own arguments (see
    `template/harness.test.ts`).
  - **An SDK harness:** `fakeModel`. Return it from `stream`.
  - **Another protocol:** write a stand-in that answers the same messages. Claude's
    and Codex's are in their folders (`fake-claude.ts`, `fake-codex.ts`).
- `fakeTurn` and `checkTurnEvents` are for your own tests.

## Rules

- Import only from `@forge/harness` and Node's own modules.
- Never write UI text except `meta`, step labels, `readyText` and `done` messages, all
  in plain words for non-developers.
- Never put keys on a command line or into the environment the AI's commands inherit.
- Never load the project's own agent config (hooks, MCP servers, allow rules) without
  Forge's say: a repo someone clones must not be able to run code or widen permissions.
- `done` is always the last event, exactly once, including on cancel and on crash.
