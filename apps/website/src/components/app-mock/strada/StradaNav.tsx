import type { StradaPageId } from '../../../content/app-mock'

/** Strada's delivery note and header: links, the logo, search, and the bag with its count. */
export function StradaNav({ bag, go }: { bag: number; go?: (page: StradaPageId) => void }): React.JSX.Element {
  const link = (page: StradaPageId) => (go ? { role: 'link', tabIndex: 0, onClick: () => go(page) } : {})
  return (
    <>
      <div className="sd-note">Free next-day delivery on orders over €100</div>
      <nav className="sd-nav">
        <span className="sd-menu">Menu</span>
        <span className="sd-links">
          <span {...link('shop')}>Shop all</span>
          <span {...link('shop')}>Running</span>
          <span {...link('shop')}>New in</span>
        </span>
        <span className="sd-logo" {...link('home')}>Strada</span>
        <span className="sd-icons">
          <span className="sd-search">Search</span>
          <span className="sd-bag" {...link('bag')}>Bag {bag}</span>
        </span>
      </nav>
    </>
  )
}
