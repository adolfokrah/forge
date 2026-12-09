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

| Folder | What it is |
| --- | --- |
| [`apps/desktop`](apps/desktop) | The Forge app: Electron, React and TypeScript. `src/main` is the Node side (agents, projects, preview, history, GitHub, hosting), `src/preload` the typed `window.forge` bridge, `src/renderer` the UI, `src/shared` the types used by all three. |
| [`apps/cloud`](apps/cloud) | Forge Cloud: the small server behind hosting, billing and downloads (Hono on Cloudflare Workers). It holds the keys the desktop app must never contain. |
| [`apps/website`](apps/website) | The website (TanStack Start), including the changelog. |
| [`prototype`](prototype) | The HTML design reference the app's look comes from. |

## Develop

You need Node.js 22 or newer, pnpm 10 and Git. To try the AI features, also install and sign in to
[Claude Code](https://docs.claude.com/en/docs/claude-code) or [Codex](https://github.com/openai/codex).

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

## License

[MIT](LICENSE) © HOGANAM LTD
