This is a desktop app for Mac, Windows and Linux, made with Electron, electron-vite, React, TanStack Router and Tailwind. Read the forge-desktop skill before changing it.

## Where things go

- `src/renderer/`: the window's contents, a React app. Screens are routes in `src/renderer/src/routes/`. This is what Forge's preview shows, in a browser.
- `src/main/index.ts`: the main process (Node). It opens windows and does what a page can't: files, menus, the tray, notifications, auto-launch.
- `src/preload/index.ts`: the bridge. It hands the window a small `window.api`. The window never gets Node, `ipcRenderer` or the file system directly.

## Rules

- Keep the window secure: `contextIsolation: true`, `sandbox: true`, no `nodeIntegration`. Main-process features go through `ipcMain.handle` plus a named function in the preload.
- `window.api` is missing in the preview (a browser). Check for it and show a sensible fallback.
- Install packages the window uses as devDependencies (they're bundled). Packages the main process needs at run time go in dependencies.

## Tests

End-to-end tests live in `tests/` and use Playwright's Electron mode, which opens the real app (`tests/launch.ts`, with a fresh data folder). Test what the person asked for, through the window like a person would; `app.evaluate` runs code in the main process to check what it saved.

## Commands

```bash
npm run dev    # the window's contents in a browser (Forge's preview)
npm run app    # the real app in its own window
npm run build  # build into out/
npm run dist   # installers for this computer's system, in release/
npm test       # end-to-end tests: Playwright opens the real app (tests/)
npx tsc --noEmit
```
