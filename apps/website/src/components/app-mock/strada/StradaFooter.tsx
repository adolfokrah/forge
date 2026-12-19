const COLUMNS: [string, string[]][] = [
  ['Shop', ['Running', 'Everyday', 'Trail', 'New in']],
  ['Help', ['Shipping', 'Returns', 'Size guide', 'Contact']],
  ['Strada', ['Our story', 'Run club', 'Stores', 'Journal']]
]

/** Strada's footer on every page: the logo and line, three columns of links, and the small print. */
export function StradaFooter(): React.JSX.Element {
  return (
    <footer className="sd-footer">
      <div className="sd-footer-top">
        <div className="sd-footer-brand">
          <span className="sd-logo">Strada</span>
          <p>Running and everyday footwear, made in small runs in Portugal.</p>
        </div>
        {COLUMNS.map(([title, links]) => (
          <div key={title} className="sd-footer-col">
            <b>{title}</b>
            {links.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
        ))}
      </div>
      <div className="sd-footer-base">
        <span>© 2026 Strada</span>
        <span>Instagram · Strava · Privacy</span>
      </div>
    </footer>
  )
}
