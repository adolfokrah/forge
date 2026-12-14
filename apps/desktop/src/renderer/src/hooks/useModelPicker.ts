import { useEffect, useRef, useState } from 'react'
import type { ModelOption } from '@shared/models'
import { useModels, currentModel } from '@renderer/stores/models'
import { useModelOptions } from '@renderer/queries/models'

/**
 * The model picker: the models on offer grouped by family, the chosen one, and the
 * menu's open state (a click outside or Escape closes it).
 */
export function useModelPicker(): {
  select: (id: string) => void
  options: ModelOption[] | null
  open: boolean
  setOpen: React.Dispatch<React.SetStateAction<boolean>>
  ref: React.RefObject<HTMLDivElement | null>
  menuRef: React.RefObject<HTMLDivElement | null>
  current: ModelOption | null
  groups: { family: ModelOption['family']; items: ModelOption[] }[]
} {
  const { selectedId, select } = useModels()
  const { options } = useModelOptions()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const current = currentModel(options, selectedId)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent
          ? e.key === 'Escape'
          : !ref.current?.contains(e.target as Node) && !menuRef.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    // A fixed menu would otherwise stay behind when the page scrolls.
    const onScroll = (e: Event): void => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  // Only the models of harnesses that are actually connected; an unavailable
  // Claude (or an unset-up DeepSeek) has no place in the menu.
  const groups = (['claude', 'gpt', 'deepseek', 'antigravity'] as const).map((f) => ({
    family: f,
    items: (options ?? []).filter((m) => m.family === f && m.available)
  }))

  return { select, options, open, setOpen, ref, menuRef, current, groups }
}
