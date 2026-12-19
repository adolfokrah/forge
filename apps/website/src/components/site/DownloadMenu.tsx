import { createPortal } from 'react-dom'
import { useAnchoredPosition } from '../../hooks/useAnchoredPosition'
import { useMenuKeys } from '../../hooks/useMenuKeys'
import { DOWNLOAD_CHOICES } from '../../lib/download-choices'
import { installHref } from '../../lib/install-links'
import { OS_ICON } from '../icons/os-icons'

const MENU_WIDTH = 256

/**
 * The list under a download button's arrow: every installer, the visitor's own marked.
 * Drawn on the page's top layer by `anchor` (below it, or above when there's no room), so
 * sections never cover it. Focus moves into it when it opens; arrow keys move between items.
 */
export function DownloadMenu({
  id,
  anchor,
  ref,
  current,
  onPick
}: {
  id: string
  anchor: React.RefObject<HTMLElement | null>
  ref: React.RefObject<HTMLDivElement | null>
  current: string | null
  onPick: () => void
}): React.JSX.Element | null {
  const pos = useAnchoredPosition(anchor, true, MENU_WIDTH, ref)
  useMenuKeys(ref, !!pos)
  if (!pos) return null
  return createPortal(
    <div
      ref={ref}
      id={id}
      role="menu"
      style={{ top: pos.top, left: pos.left, width: MENU_WIDTH, maxHeight: pos.maxHeight }}
      className="fixed z-50 overflow-y-auto rounded-xl border border-line bg-ink-2 p-1.5 text-left shadow-[0_24px_60px_-16px_#000]"
    >
      {DOWNLOAD_CHOICES.map((c) => {
        const Icon = OS_ICON[c.os]
        const mine = current === `${c.os}:${c.file}`
        return (
          <a
            key={`${c.os}:${c.file}`}
            role="menuitem"
            href={installHref(c.os, c.file)}
            onClick={onPick}
            className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-paper transition-colors duration-150 hover:bg-ink-3 focus-visible:bg-ink-3 focus-visible:outline-none"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-ink-3">
              <Icon className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[14px] font-medium">
                {c.label}
                {mine && (
                  <span className="rounded-full bg-ink-3 px-2 py-px text-[11px] font-normal text-muted">
                    This computer
                  </span>
                )}
              </span>
              <span className="block text-[12.5px] text-faint">{c.note}</span>
            </span>
          </a>
        )
      })}
    </div>,
    document.body
  )
}
