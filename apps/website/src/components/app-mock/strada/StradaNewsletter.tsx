/** The newsletter band: first pick of every drop, an email field and Join. */
export function StradaNewsletter(): React.JSX.Element {
  return (
    <section className="sd-news">
      <div>
        <h2>First pick of every drop.</h2>
        <p>New colours, restocks and club runs. One email a month.</p>
      </div>
      <div className="sd-news-form">
        <span className="sd-input">Your email</span>
        <span className="sd-btn">Join</span>
      </div>
    </section>
  )
}
