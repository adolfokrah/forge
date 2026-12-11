# Contributing to Forge

Thanks for wanting to help! Bug reports, ideas and pull requests are all welcome.

## What you need

| | |
| --- | --- |
| **Computer** | macOS, Windows or Linux |
| **Node.js** | 22 or newer ([nodejs.org](https://nodejs.org)) |
| **pnpm** | 10 (`corepack enable` sets it up, or `npm i -g pnpm`) |
| **Git** | any recent version |
| **An AI tool** (to try building) | [Claude Code](https://docs.claude.com/en/docs/claude-code) or [Codex](https://github.com/openai/codex), installed and signed in. Most work on the app (UI, previews, versions, GitHub) doesn't need one. |

You **don't** need any Forge keys, an Apple developer account or a Cloudflare account to work on the
desktop app. The app talks to the public Forge Cloud for hosting, like any installed copy.

## Get it running

```bash
git clone https://github.com/adolfokrah/forge.git
cd forge
pnpm install
pnpm dev
```

`pnpm dev` opens Forge with hot reload. Your projects live in `~/Forge` (`%USERPROFILE%\Forge` on
Windows), the same as an installed copy.

## Before you open a pull request

Run the same checks the maintainers do:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:e2e   # builds the app and drives it with Playwright
```

Then:

1. Fork the repo and create a branch from `main` (`fix-preview-reload`, `add-supabase-connector`…).
2. Keep the pull request focused on one change, and say what it does and how you checked it.
   Screenshots help for anything visible.
3. Add or update tests for behaviour you change.

## How Forge is written

- **Plain words in the UI.** Forge is for people who aren't developers: "Save to GitHub", not
  "commit and push". No jargon in buttons, messages or errors.
- **No dead buttons.** Everything on screen does something, or isn't there.
- **Security rules for the app:** `contextIsolation` and `sandbox` stay on, `nodeIntegration` stays
  off, the renderer only reaches the system through the typed `window.forge` bridge, and every IPC
  handler checks its arguments (zod). Local servers bind to `127.0.0.1` only.
- **No secrets in the app or the repo.** Keys that must stay private live in Forge Cloud
  (`apps/cloud`), set with `wrangler secret put`. Never commit `.env*` files, signing certificates
  (`.p8`, `.p12`, `.cer`) or tokens.
- **Clean code, one concern per file.** Components render, hooks (`useX.ts`) hold state, effects
  and calls to the app, and pure logic lives in its own tested modules. One component per file.
  The full standard is in [`.claude/skills/forge-code-standards/SKILL.md`](.claude/skills/forge-code-standards/SKILL.md).
- Match the code around you: its naming, comment style and patterns. Prettier formats on
  `pnpm format`.

## Working on Forge Cloud or the website

- **Forge Cloud** (`apps/cloud`) runs on Cloudflare Workers. You can run it locally with
  `pnpm cloud:dev`; deploying needs your own Cloudflare account (change `account_id` in
  `apps/cloud/wrangler.jsonc`) and your own secrets. Only maintainers deploy the real one.
- **Website** (`apps/website`): `pnpm website:dev`. The changelog is in
  `apps/website/src/content/changelog.ts`.

## Building installers (optional)

```bash
cd apps/desktop
pnpm dist:mac:unsigned   # Mac, without Apple signing
pnpm dist:win            # Windows
pnpm dist:linux          # Linux (AppImage and .deb)
```

Signed and notarized releases are made by the maintainers.

## Reporting a security problem

Please don't open a public issue. Use GitHub's
[private vulnerability reporting](https://github.com/adolfokrah/forge/security/advisories/new)
instead, and we'll get back to you.

## License

By contributing, you agree that your contributions are licensed under the [Functional Source License, FSL-1.1-MIT](LICENSE.md).
