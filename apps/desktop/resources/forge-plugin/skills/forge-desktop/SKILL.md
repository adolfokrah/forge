---
name: forge-desktop
description: Use in a desktop app project (Electron): building screens, the main process, native features like files, menus, the tray and notifications, security, testing in the real window, and packaging installers for Mac, Windows and Linux.
---

# Desktop apps in Forge (Electron)

The project is an Electron app made with electron-vite, React, TanStack Router and
Tailwind. Read the project's `AGENTS.md` first. Electron changes often: check the docs for
the `electron` version in `package.json` (https://www.electronjs.org/docs/latest) rather
than trusting memory.

## How the person sees it

Forge starts the app in its own window, outside Forge, like a phone simulator:
`npx electron-vite dev -w --remoteDebuggingPort $PORT` (the project's `.forge/start.json`).
Restart it with `run_server` and that exact command (`restart: true`) after changing
`package.json` or `electron.vite.config.ts`. Never start it in your own terminal: it stops
when your reply ends.

- The window's screens (`src/renderer`) reload as you change them. The main process and the
  preload (`src/main`, `src/preload`) rebuild and restart the app by themselves (`-w`).
- Forge's browser tools act on that real window: `browser_snapshot`, `browser_click`,
  `browser_type`, `browser_take_screenshot`, `browser_console_messages`, and
  `browser_navigate` to a route ("/settings"). `window.api` and everything native work
  there, so test the real thing. `browser_resize` makes the window narrow or wide.
- Never write `[preview:]` lines. Say in plain words what changed and where to click in the
  window to see it.

## Where code goes

- **Screens** are routes in `src/renderer/src/routes/`, built like Forge's web apps
  (forge-design, forge-app-ui, forge-copy): a real look, not a template.
- **Native features** live in the main process (`src/main`): files and folders (`fs`,
  `dialog`), menus (`Menu`), the tray (`Tray`), notifications (`Notification`), the
  clipboard, opening links (`shell.openExternal`), launching at login, global shortcuts.
- **The bridge** is `src/preload/index.ts`. Add one named function per feature, backed by
  `ipcMain.handle('feature:action', …)` in main and `ipcRenderer.invoke` in the preload, then
  type it on `window.api`. Validate every argument in main.
- Keep data on the person's computer: `app.getPath('userData')` for settings and app data,
  or a folder they choose with `dialog.showOpenDialog`.

## Keep it secure

- Never turn on `nodeIntegration`, turn off `contextIsolation` or `sandbox`, or expose
  `ipcRenderer`, `require` or the file system itself to the window.
- Only load the app's own pages in its windows. Websites open in the person's browser
  (`shell.openExternal`), which the starter already does for links.
- Keep the Content-Security-Policy in `src/renderer/index.html`; widen it only for what the
  app really needs (an API's address in `connect-src`).

## Testing native features

The window's own features are tested with the browser tools. The operating system's own
pop-ups (the file picker, save dialogs, the menu bar) aren't part of the page and can't be
clicked. When a flow goes through one, add a test switch: when the environment variable
`FORGE_TEST_PICK` is set, the main process uses that path instead of opening the dialog.
Then test the rest of the flow in the window and tell the person which step needs their own
click.

## Tests

The app has end-to-end tests in `tests/`, with Playwright's Electron mode: it opens the real
app (built into `out-test/`, so it runs while the app is open) with a fresh data folder
(`APP_TEST_DATA`) and clicks through it like a person. `npm test` runs them.

- When the person asks to test something, or a feature is done, write a test for what they
  asked ("saving a note keeps it after a restart") in `tests/`, run `npm test`, and fix
  what fails. Use `launch()` from `tests/launch.ts`.
- Check through the window (`win.getByRole`, `win.getByText`), and check what the main
  process did with `app.evaluate` (a file saved, a setting stored).
- Say plainly which tests ran and passed; never claim a test passed without running it.

## The preview in a browser

The renderer also runs in a plain browser (`npm run dev`), where `window.api` is missing.
Keep screens working there with a sensible fallback (`window.api?.…`), but test in the real
window.

## Installers

`npm run dist` builds an installer for the system it runs on (a `.dmg` on a Mac, an `.exe`
on Windows, an AppImage on Linux) into `release/`, with the settings in
`electron-builder.yml` (name, app id, icon in `build/`). Say plainly that:

- an unsigned Mac app shows a warning on other people's Macs until it's signed and
  notarized with an Apple Developer account, and an unsigned Windows installer shows
  SmartScreen;
- installers for another system are best built on that system (or in CI).
