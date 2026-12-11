// The window itself: which computer it runs on, and its title bar on Windows/Linux.

/** The operating system Forge runs on ('darwin', 'win32', 'linux'). */
export function appPlatform(): string {
  return window.forge.app.platform
}

/** The operating system, read safely when there's no window or bridge (as in tests). */
export function platform(): string | undefined {
  return typeof window !== 'undefined' ? window.forge?.app?.platform : undefined
}

/** Matches the title bar's window buttons (Windows/Linux) to the theme. */
export function setTitlebarTheme(theme: 'dark' | 'light'): void {
  void window.forge.app.titlebarTheme(theme)
}
