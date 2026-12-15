import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

// Forge's own tooltips, VS Code style. Electron's native `title` tooltips show late (or not
// at all over the title bar), so every element's `title` is shown here instead: hover for a
// moment and it appears; once one is showing, moving to the next shows it right away.

const DELAY = 450
const WARM = 400 // how long after one hides the next still shows without waiting
const GAP = 6

interface Tip {
  text: string
  x: number
  y: number
  above: boolean
}

/**
 * The element under the pointer that has something to say. Its `title` is set aside while
 * the pointer is on it (so the native tooltip doesn't show as well) and put back after.
 */
function tipTarget(from: EventTarget | null): HTMLElement | null {
  const el = from instanceof Element ? from.closest<HTMLElement>('[title]') : null
  const title = el?.getAttribute('title')
  if (!el || !title) return null
  el.dataset.tip = title
  el.removeAttribute('title')
  return el
}

function giveBack(el: HTMLElement): void {
  if (el.dataset.tip && !el.hasAttribute('title')) el.setAttribute('title', el.dataset.tip)
  delete el.dataset.tip
}

function place(el: HTMLElement, text: string): Tip {
  const r = el.getBoundingClientRect()
  const above = r.bottom + 40 > window.innerHeight
  return { text, x: r.left + r.width / 2, y: above ? r.top - GAP : r.bottom + GAP, above }
}

export function Tooltips(): React.JSX.Element | null {
  const [tip, setTip] = useState<Tip | null>(null)

  useEffect(() => {
    let current: HTMLElement | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    let shown = false
    let hiddenAt = 0
    // Clicking, typing or scrolling just hides the tooltip; the title stays aside until the
    // pointer leaves, so the native one doesn't pop up instead.
    const close = (): void => {
      clearTimeout(timer)
      if (shown) hiddenAt = Date.now()
      shown = false
      setTip(null)
    }
    const hide = (): void => {
      close()
      if (current) giveBack(current)
      current = null
    }
    const over = (e: PointerEvent): void => {
      if (current && current.contains(e.target as Node)) return
      hide()
      const el = tipTarget(e.target)
      if (!el) return
      current = el
      const show = (): void => {
        if (current !== el || !el.isConnected) return
        shown = true
        setTip(place(el, el.dataset.tip ?? ''))
      }
      if (Date.now() - hiddenAt < WARM) show()
      else timer = setTimeout(show, DELAY)
    }
    const out = (e: PointerEvent): void => {
      if (current && !current.contains(e.relatedTarget as Node | null)) hide()
    }
    document.addEventListener('pointerover', over, true)
    document.addEventListener('pointerout', out, true)
    window.addEventListener('pointerdown', close, true)
    window.addEventListener('keydown', close, true)
    window.addEventListener('scroll', close, true)
    window.addEventListener('blur', hide)
    return () => {
      hide()
      document.removeEventListener('pointerover', over, true)
      document.removeEventListener('pointerout', out, true)
      window.removeEventListener('pointerdown', close, true)
      window.removeEventListener('keydown', close, true)
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('blur', hide)
    }
  }, [])

  if (!tip) return null
  return createPortal(
    <div
      className="pointer-events-none fixed z-[1000] max-w-[280px] animate-in rounded-[6px] border border-line bg-card px-2 py-1 text-[13px] leading-[1.4] whitespace-normal text-paper shadow-(--shadow-pop) duration-75 fade-in-0"
      role="tooltip"
      ref={(node) => {
        // Keep it on screen: shift sideways if centring it would run off an edge.
        if (!node) return
        const w = node.offsetWidth
        const left = Math.min(Math.max(8, tip.x - w / 2), window.innerWidth - w - 8)
        node.style.left = `${left}px`
      }}
      style={{ top: tip.y, transform: tip.above ? 'translateY(-100%)' : undefined }}
    >
      {tip.text}
    </div>,
    document.body
  )
}
