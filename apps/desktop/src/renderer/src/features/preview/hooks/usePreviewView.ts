import { useEffect, useRef, useState } from 'react'
import type { FrameRect } from '@shared/ipc-types'
import { previewSnapshot, setPreviewView } from '@renderer/queries/preview'
import { COVER_SELECTOR, covered, sameRect } from '../lib/view-cover'

/** How often the preview's place is checked (panels and layout move it without resizing). */
const CHECK_MS = 200
/** How often the picture under a menu is taken again, so the site doesn't look paused. */
const STILL_MS = 120

/**
 * Keeps the preview's browser view (main draws it over Forge's page) on its placeholder:
 * same box, shown only while the tab is, and swapped for a still picture while Forge's
 * own menus or dialogs overlap it (taken again every moment, so the site keeps moving),
 * or while `freeze` (drawing on it). Returns the picture (null while the live view shows).
 */
export function usePreviewView({
  slot,
  url,
  browsing,
  scope,
  hidden,
  reload,
  freeze
}: {
  slot: React.RefObject<HTMLDivElement | null>
  /** The site's address while it runs. */
  url: string | null
  /** A browser tab (not the site's) is showing: the view shows even with no site running. */
  browsing: boolean
  /** The project: another project's preview tabs close. */
  scope: string
  hidden: boolean
  reload: number
  freeze: boolean
}): string | null {
  const [still, setStill] = useState<string | null>(null)
  // What main was last told, to send only changes.
  const sent = useRef<{
    bounds: FrameRect | null
    visible: boolean
    url: string | null
    reload: number
    scope: string
  }>({ bounds: null, visible: false, url: null, reload: -1, scope: '' })
  const stillRef = useRef<string | null>(null)
  const pending = useRef(false)

  useEffect(() => {
    let stopped = false
    /** The placeholder's inside box (borders off), in page pixels. */
    const measure = (): FrameRect | null => {
      const el = slot.current
      if (!el || !el.offsetParent) return null
      const r = el.getBoundingClientRect()
      return {
        x: r.left + el.clientLeft,
        y: r.top + el.clientTop,
        width: el.clientWidth,
        height: el.clientHeight
      }
    }
    const coveredNow = (box: FrameRect): boolean =>
      covered(
        box,
        [...document.querySelectorAll<HTMLElement>(COVER_SELECTOR)]
          .filter((el) => !slot.current?.contains(el))
          .map((el) => {
            const r = el.getBoundingClientRect()
            return { x: r.left, y: r.top, width: r.width, height: r.height }
          })
      )
    const update = async (): Promise<void> => {
      if (stopped || pending.current) return
      const box = hidden ? null : measure()
      const live = (!!url || browsing) && !!box && !freeze && !coveredNow(box)
      const last = sent.current
      // Covered (or drawing): the still picture goes up first, then the live view hides.
      if (!live && last.visible && box) {
        pending.current = true
        const pic = await previewSnapshot()
        pending.current = false
        if (stopped) return
        stillRef.current = pic
        setStill(pic)
      }
      if (
        last.url === url &&
        last.scope === scope &&
        last.visible === live &&
        last.reload === reload &&
        sameRect(last.bounds, box)
      )
        return
      sent.current = { bounds: box, visible: live, url, reload, scope }
      setPreviewView({ url, bounds: box, visible: live, reload, scope })
      // Live again: the still picture goes once the view is back on top.
      if (live && stillRef.current) {
        stillRef.current = null
        setTimeout(() => !stopped && setStill(null), 50)
      }
    }
    // Under a menu (not while drawing, which needs it still): keep the picture moving.
    const refresh = async (): Promise<void> => {
      if (stopped || freeze || pending.current || !stillRef.current) return
      pending.current = true
      const pic = await previewSnapshot()
      pending.current = false
      if (stopped || !stillRef.current || !pic) return
      stillRef.current = pic
      setStill(pic)
    }
    const tick = (): void => void update()
    tick()
    const timer = setInterval(tick, CHECK_MS)
    const moving = setInterval(() => void refresh(), STILL_MS)
    // Menus and dialogs opening: at once, not on the next check.
    const watch = new MutationObserver(tick)
    watch.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'open', 'hidden', 'style']
    })
    const resize = new ResizeObserver(tick)
    if (slot.current) resize.observe(slot.current)
    window.addEventListener('resize', tick)
    return () => {
      stopped = true
      clearInterval(timer)
      clearInterval(moving)
      watch.disconnect()
      resize.disconnect()
      window.removeEventListener('resize', tick)
    }
  }, [slot, url, browsing, scope, hidden, reload, freeze])

  // Leaving (another page of Forge's, or the project closes): the view hides. The site's
  // tab stays open (it closes only when the site stops), so its address goes along.
  useEffect(
    () => () => {
      const last = sent.current
      sent.current = { bounds: null, visible: false, url: null, reload: -1, scope: '' }
      setPreviewView({
        url: last.url,
        bounds: null,
        visible: false,
        reload: Math.max(0, last.reload),
        scope: last.scope
      })
    },
    []
  )
  return still
}
