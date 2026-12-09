// How the AI's preview actions read in chat, for Claude and Codex alike.

const LABELS: Record<string, (a: Record<string, unknown>) => string> = {
  look: () => 'Looked at the preview',
  click: (a) => (a.text ? `Clicked “${String(a.text)}” in the preview` : 'Clicked in the preview'),
  type: (a) => (a.label ? `Filled in “${String(a.label)}”` : 'Typed in the preview'),
  press: (a) => `Pressed ${String(a.key ?? 'a key')} in the preview`,
  scroll: (a) =>
    a.to === 'up' || a.to === 'top' ? 'Scrolled up the preview' : 'Scrolled down the preview',
  go: (a) =>
    a.path === 'back'
      ? 'Went back a page'
      : a.path === 'reload'
        ? 'Reloaded the preview'
        : `Opened ${String(a.path ?? 'a page')}`,
  resize: (a) => (a.device === 'phone' ? 'Checked the phone layout' : 'Checked the desktop layout'),
  logs: () => 'Checked the preview for errors'
}

/** A plain label for a forge-browser tool call, or null for other tools. */
export function browserLabel(
  server: string | null | undefined,
  tool: string,
  args: unknown
): string | null {
  if (server !== 'forge-browser') return null
  const fn = LABELS[tool]
  return fn ? fn((args && typeof args === 'object' ? args : {}) as Record<string, unknown>) : null
}
