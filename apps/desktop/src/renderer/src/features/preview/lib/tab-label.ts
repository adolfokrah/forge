import type { PreviewTab } from '@shared/ipc-types'

/** A browser tab's label: its page title, else its address's host ("localhost:5173"). */
export function tabLabel(t: PreviewTab): string {
  const titled = !!t.title && !/^(https?:|about:)/.test(t.title)
  if (titled) return t.title
  try {
    return new URL(t.url).host || 'New tab'
  } catch {
    return 'New tab'
  }
}
