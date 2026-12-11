import { HOURS } from '../../lib/bakery'

/** Opening hours: the band the chat clip asks for in its second request. */
export function BakeryHours(): React.JSX.Element {
  return (
    <section className="bk-hours" data-tour="hours">
      <div>
        <span className="bk-eyebrow">Visit us</span>
        <h2>Opening hours</h2>
        <small>12 Linden Street · Come early for croissants</small>
      </div>
      <dl>
        {HOURS.map((h) => (
          <div key={h.days}>
            <dt>{h.days}</dt>
            <dd>{h.time}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
