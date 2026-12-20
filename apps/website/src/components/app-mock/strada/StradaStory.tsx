import { stradaPhoto } from '../../../content/app-mock'

/** The brand story band: a photo beside how the shoes are made, with three facts. */
export function StradaStory(): React.JSX.Element {
  return (
    <section className="sd-story">
      <div className="sd-story-photo" style={{ backgroundImage: stradaPhoto('pair-stripes.webp') }} />
      <div className="sd-story-copy">
        <small>Our story</small>
        <h2>Tested on the streets before they reach yours.</h2>
        <p>
          Every Strada pair runs 600 km with our club in Lisbon before it goes on sale. What wears out gets
          rebuilt; what feels heavy gets cut.
        </p>
        <div className="sd-facts">
          <span><b>212 g</b>Strada 02, EU 42</span>
          <span><b>600 km</b>tested per model</span>
          <span><b>30 days</b>to run them and return</span>
        </div>
      </div>
    </section>
  )
}
