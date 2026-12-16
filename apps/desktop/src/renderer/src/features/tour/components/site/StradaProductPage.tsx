import { STRADA_DETAILS as DETAILS, stradaPhoto } from '../../lib/strada'

/** Strada's product page: the Strada 02, its sizes and Add to bag. */
export function StradaProductPage({ assets }: { assets: string | null }): React.JSX.Element {
  return (
    <section className="sd-page">
      <div className="sd-crumbs">Home / Running / Strada 02 – Road</div>
      <div className="sd-product">
        <div
          className="sd-product-photo"
          style={{ backgroundImage: stradaPhoto(assets, 'model-stool.jpg') }}
        />
        <div className="sd-product-info">
          <h1>Strada 02 – Road</h1>
          <span className="sd-price">€179</span>
          <p>Foam that gives back, a knit that breathes and a sole that grips wet streets.</p>
          <div className="sd-sizes">
            {['40', '41', '42', '43', '44', '45', '46', '47'].map((s) => (
              <i key={s} className={s === '42' ? 'on' : undefined}>
                EU {s}
              </i>
            ))}
          </div>
          <span className="sd-btn">Add to bag</span>
          <div className="sd-details">
            {DETAILS.map(([title, text]) => (
              <div key={title}>
                <b>{title}</b>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
