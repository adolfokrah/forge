import type { PreviewTab } from '@shared/ipc-types'

/** A preview tab's label: its page title, else its address's host ("Your site" for tab 1). */
export function tabLabel(t: PreviewTab): string {
  const titled = !!t.title && !/^(https?:|about:)/.test(t.title)
  if (t.site) return titled ? t.title : 'Your site'
  if (titled) return t.title
  try {
    return new URL(t.url).host || 'New tab'
  } catch {
    return 'New tab'
  }
}
