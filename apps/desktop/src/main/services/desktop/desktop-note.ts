// What the AI is told with each message in a desktop app project (Home's "Desktop app").

/** With every message in a desktop app project. */
export const DESKTOP_NOTE =
  'This project is a desktop app made with Electron: follow the forge-desktop skill. It runs in its own window outside Forge, started with run_server and `npx electron-vite dev -w --remoteDebuggingPort $PORT` (never in your own terminal). Forge’s browser tools act on that real window, native features included: test there, and never write [preview:] lines. Native features go through the main process and a small window.api in the preload; never give the window Node.'
