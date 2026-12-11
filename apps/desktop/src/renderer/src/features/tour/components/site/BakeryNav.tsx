import { cn } from '@renderer/lib/cn'

/** The bakery site's top bar. */
export function BakeryNav({ rounded }: { rounded: boolean }): React.JSX.Element {
  return (
    <nav className="bk-nav">
      <span className="bk-logo">
        <i>C</i>Crumb &amp; Co.
      </span>
      <span className="bk-links">
        <span>Menu</span>
        <span>Our story</span>
        <span>Visit</span>
      </span>
      <span className={cn('bk-btn small', rounded && 'round')}>Order ahead</span>
    </nav>
  )
}
