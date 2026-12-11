import { MENU } from '../../lib/bakery'

/** This week's bakes, with prices. */
export function BakeryMenu(): React.JSX.Element {
  return (
    <section className="bk-menu" data-tour="menu">
      <div className="bk-head">
        <span className="bk-eyebrow">The menu</span>
        <h2>This week&apos;s bakes</h2>
      </div>
      <div className="bk-menu-list">
        {MENU.map((m) => (
          <div key={m.name} className="bk-item">
            <div>
              <b>{m.name}</b>
              <small>{m.note}</small>
            </div>
            <span className="bk-leader" />
            <span className="bk-price">{m.price}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
