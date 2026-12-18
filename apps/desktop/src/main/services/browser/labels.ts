import { TOOL_TITLES } from './tool-titles'

// How the AI's uses of Forge's own tools (forge-browser) read in chat, for Claude and
// Codex alike: the tool's title, or more precise words when its arguments say more.

const str = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null)

const DETAILED: Record<string, (a: Record<string, unknown>) => string | null> = {
  browser_click: (a) => str(a.element) && `Clicked “${str(a.element)}” in the preview`,
  browser_type: (a) => str(a.element) && `Filled in “${str(a.element)}”`,
  browser_press_key: (a) => str(a.key) && `Pressed ${str(a.key)} in the preview`,
  browser_navigate: (a) => {
    const url = str(a.url)
    if (!url) return null
    // A page of the site reads as its path ("/about"), anything else as its address.
    const path = url.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, '')
    return `Opened ${path || '/'} in the preview`
  },
  browser_resize: (a) =>
    a.device === 'phone' ? 'Checked the phone layout' : 'Checked the desktop layout',
  run_server: (a) => (str(a.name) && a.name !== 'Website' ? `Started ${str(a.name)}` : null)
}

/** A plain label for a forge-browser tool call, or null for other servers' tools. */
export function browserLabel(
  server: string | null | undefined,
  tool: string,
  args: unknown
): string | null {
  if (server !== 'forge-browser') return null
  const a = (args && typeof args === 'object' ? args : {}) as Record<string, unknown>
  return DETAILED[tool]?.(a) || TOOL_TITLES[tool] || null
}
