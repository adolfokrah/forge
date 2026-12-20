import { useState } from 'react'
import { STRADA_DETAILS, stradaPhoto } from '../../../content/app-mock'

const SIZES = ['40', '41', '42', '43', '44', '45', '46', '47']

/** Strada's product page: the Strada 02, its sizes and Add to bag. */
export function StradaProduct({ add }: { add?: () => void }): React.JSX.Element {
  const [size, setSize] = useState('42')
  return (
    <section className="sd-page">
      <div className="sd-crumbs">Home / Running / Strada 02 – Road</div>
      <div className="sd-product">
        <div className="sd-product-photo" style={{ backgroundImage: stradaPhoto('model-stool.webp') }} />
        <div className="sd-product-info">
          <h1>Strada 02 – Road</h1>
          <span className="sd-price">€179</span>
          <p>Foam that gives back, a knit that breathes and a sole that grips wet streets.</p>
          <div className="sd-sizes">
            {SIZES.map((s) => (
              <i key={s} className={s === size ? 'on' : undefined} onClick={() => setSize(s)} style={{ cursor: 'pointer' }}>
                EU {s}
              </i>
            ))}
          </div>
          <span className="sd-btn" onClick={add} style={add ? { cursor: 'pointer' } : undefined}>
            Add to bag
          </span>
          <div className="sd-details">
            {STRADA_DETAILS.map(([title, text]) => (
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
