/** Strada's delivery note and header: links, the logo, and the bag with how many pairs. */
export function StradaNav({ bag }: { bag: number }): React.JSX.Element {
  return (
    <>
      <div className="sd-note">Free next-day delivery on orders over €100</div>
      <nav className="sd-nav">
        <span className="sd-links">
          <span>Shop all</span>
          <span>Running</span>
          <span>New in</span>
        </span>
        <span className="sd-logo">Strada</span>
        <span className="sd-icons">
          <span>Search</span>
          <span className="sd-bag">Bag {bag}</span>
        </span>
      </nav>
    </>
  )
}
