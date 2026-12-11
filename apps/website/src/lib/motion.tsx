import { useEffect } from 'react'

// Headline words sharpen out of a blur one after another (CSS only, so it runs before hydration).
export function BlurWords({
  text,
  start = 80,
  step = 70
}: {
  text: string
  start?: number
  step?: number
}) {
  return (
    <>
      {text.split(' ').map((w, i, all) => (
        <span
          key={i}
          className="blur-in inline-block"
          style={{ '--d': `${start + i * step}ms` } as React.CSSProperties}
        >
          {w}
          {i < all.length - 1 ? '\u00a0' : ''}
        </span>
      ))}
    </>
  )
}

// Fades [data-reveal] elements up out of a blur as they scroll into view. Anything
// already on screen when the page loads is shown straight away, so nothing flashes.
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    for (const el of els)
      if (el.getBoundingClientRect().top < innerHeight * 0.9) el.classList.add('is-in')
    root.classList.add('reveal-on')
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          e.target.classList.add('is-in')
          io.unobserve(e.target)
        }
      },
      { rootMargin: '0px 0px -10% 0px' }
    )
    for (const el of els) if (!el.classList.contains('is-in')) io.observe(el)
    return () => io.disconnect()
  }, [])
}

