<p align="center">
  <img src="apps/website/public/logo.png" alt="Forge" width="96" height="96">
</p>

<h1 align="center">Forge</h1>

<p align="center">
  Build websites and apps by describing them, with the Claude or ChatGPT plan you already have.
  <br>
  <a href="https://forge-cloud.forge-live.workers.dev/download/mac-arm64">Mac (Apple Silicon)</a> ·
  <a href="https://forge-cloud.forge-live.workers.dev/download/mac-x64">Mac (Intel)</a> ·
  <a href="https://forge-cloud.forge-live.workers.dev/download/windows-x64">Windows</a> ·
  <a href="https://forge-cloud.forge-live.workers.dev/download/linux-appimage">Linux</a>
</p>

<p align="center">
  <img src="apps/website/public/hero/hero-poster.jpg" alt="Forge building a shop: the chat on the left, the live site on the right" width="900">
</p>

Forge is a desktop app for Mac, Windows and Linux. You describe what you want, and it builds it
with the **Claude Code** or **Codex** command-line tool that's already signed in on your computer,
so you use your own subscription and Forge never holds your AI keys. You watch the site change in
a live preview as each part lands.

- **Chat to build:** describe a page, attach a screenshot, a Figma file or a link to a site you like.
- **Live preview:** click any part of the page to point at it; the AI can use the preview too, to check its own work.
- **Versions:** every change is saved, and you can look at or go back to any of them.
- **Connectors:** a database (Neon), sign-in, photo uploads and selling with Cashiar, set up for you.
- **GitHub:** save your project to a repository and keep it in sync.
- **Hosting:** publish to a free address in one click, see your visitors on a world map, and (on Pro) use your own domain.
- **Updates itself** once installed.

## How it's organised

This is a pnpm workspace with three apps:

| Folder                         | What it is                                                                                                                                                                                                                                        |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`apps/desktop`](apps/desktop) | The Forge app: Electron, React and TypeScript. `src/main` is the Node side (agents, projects, preview, history, GitHub, hosting), `src/preload` the typed `window.forge` bridge, `src/renderer` the UI, `src/shared` the types used by all three. |
| [`apps/cloud`](apps/cloud)     | Forge Cloud: the small server behind hosting, billing and downloads (Hono on Cloudflare Workers). It holds the keys the desktop app must never contain.                                                                                           |
| [`apps/website`](apps/website) | The website (TanStack Start), including the changelog.                                                                                                                                                                                            |
| [`prototype`](prototype)       | The HTML design reference the app's look comes from.                                                                                                                                                                                              |

## Develop

You need Node.js 22 or newer, pnpm 10 and Git. For the AI features, Forge downloads its own pinned
copies of Claude Code, Codex, DeepSeek Harness and Google's Gemini CLI the first time you set them
up (in development it also uses the `claude`, `codex` and `agy` already on your PATH).

```bash
pnpm install
pnpm dev            # the desktop app with hot reload
pnpm test           # unit tests in every app
pnpm test:e2e       # build the app, then end-to-end tests (Playwright + Electron)
pnpm typecheck
pnpm lint
pnpm website:dev    # the website
```

Want to help? Read [CONTRIBUTING.md](CONTRIBUTING.md).

### AI program versions

Forge runs exact versions of each AI, set in
`apps/desktop/src/main/services/agents/pins.ts`. On first use it downloads the ones a person
picks:

- Claude Code (Anthropic), from npm (`@anthropic-ai/claude-agent-sdk-<platform>`)
- Codex (OpenAI), from npm (`@openai/codex@<version>-<platform>`)
- Gemini's Antigravity CLI (Google), from Google's release manifest
- DeepSeek Harness (DeepSeek), from npm, plus its Node runtime from nodejs.org
- OpenCode (open source), from npm (`opencode-<os>-<arch>`)
- Grok Build (xAI), from npm (`@xai-official/grok-<os>-<arch>`)
- Muse Code (Meta), from Meta's download server and release manifest

Each download is checked against its maker's published checksum and run unmodified; none of
them are in the installer. Forge switches off the Gemini CLI's self-updater for its own copy, so
the pinned version is the one that runs.

To move the Codex pin, change `CODEX_VERSION`, open Forge once (or set `CODEX_BIN` to the new
binary), then run `pnpm --filter forge codex:drift`. It lists every app-server protocol change
since the saved snapshot in `apps/desktop/scripts/codex-protocol/`; check `codex/run.ts` and
`codex/app-server.ts` against it, then save with `pnpm --filter forge codex:drift --write`.
To move the Claude pin, change `CLAUDE_SDK_VERSION` and check that the flags in
`claude/run.ts` still exist (`claude --help`).

## Notice: the AI programs Forge runs

Forge runs these AI programs, each made by its own company and downloaded unmodified on your
computer: Claude Code (Anthropic), Codex (OpenAI), Antigravity CLI (Google), DeepSeek Harness
(DeepSeek), OpenCode (open source), Grok Build (xAI) and Muse Code (Meta). Your use of each is
subject to its maker's terms; for Claude Code, see
[Anthropic's terms](https://code.claude.com/docs/en/legal-and-compliance). All usage is billed
to your own plan or account with that company, or your own API key; Forge doesn't pay for,
resell or route it. Signing in happens in each program's own flow, and Forge never sees, stores
or relays your sign-in credentials. An API key you add in Forge is kept in your system's
keychain (Anthropic) or by the program itself (OpenAI's Codex, OpenCode), and goes only to that
program.

## Code signing policy

The macOS app is signed with HOGANAM LTD's Apple Developer ID and notarized by Apple. Windows
installers and Linux packages aren't signed yet; on Windows, SmartScreen may warn the first time
(More info, then Run anyway).

Installers are built by GitHub Actions (`.github/workflows/release.yml`) from tagged commits in
this repository, from Forge's own source only, and every release is approved by hand before
it's published.

- Committers and reviewers: the maintainers of this repository
- Approvers: the maintainers of this repository

Privacy: see [forgeai.run/privacy](https://forgeai.run/privacy). Anonymous usage stats can
be switched off on Forge's Welcome screen or in Settings › Forge › Privacy.

## License

[FSL-1.1-MIT](LICENSE.md) (Functional Source License). Forge is free to use, including for building your own or your clients' sites. You may not sell it or offer it as a competing product or service. Each release becomes MIT two years after it ships.
