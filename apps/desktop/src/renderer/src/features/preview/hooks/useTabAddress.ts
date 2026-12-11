import { useState } from 'react'
import type { PreviewTab } from '@shared/ipc-types'
import { previewTabGo } from '@renderer/queries/preview'

/**
 * A tab's address field: shows the tab's address, edits freely, Enter goes there,
 * Escape puts the address back. Empty on a new tab, ready to type in. When the tab moves
 * on (a link, back, another tab) the field follows: edits belong to one address.
 */
export function useTabAddress(tab: PreviewTab): {
  value: string
  setValue: (v: string) => void
  error: string | null
  blank: boolean
  go: () => void
  reset: () => void
} {
  const shown = tab.url === 'about:blank' ? '' : tab.url
  const key = `${tab.id} ${shown}`
  const [edit, setEdit] = useState<{ key: string; value: string; error: string | null } | null>(
    null
  )
  const mine = edit?.key === key ? edit : null
  const value = mine ? mine.value : shown
  const go = (): void => {
    if (!value.trim()) return
    void previewTabGo(tab.id, value).then((error) => setEdit({ key, value, error }))
  }
  return {
    value,
    setValue: (v) => setEdit({ key, value: v, error: null }),
    error: mine?.error ?? null,
    blank: !shown,
    go,
    reset: () => setEdit(null)
  }
}
