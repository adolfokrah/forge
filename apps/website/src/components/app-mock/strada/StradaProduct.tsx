import { useState } from 'react'
import { STRADA_DETAILS, stradaPhoto } from '../../../content/app-mock'

const SIZES = ['40', '41', '42', '43', '44', '45', '46', '47']
const COLOURS = ['#2f5d8a', '#0d0d0d', '#e8e4dc']
/** The size guide: EU, US and the foot's length in cm. */
const GUIDE = [
  ['EU', 'US', 'Foot', 'UK'],
  ['40', '7', '25.0 cm', '6.5'],
  ['42', '8.5', '26.5 cm', '8'],
  ['44', '10', '28.0 cm', '9.5'],
  ['46', '12', '29.5 cm', '11']
].flat()

/** Strada's product page: the Strada 02, its sizes and Add to bag. */
export function StradaProduct({ add }: { add?: () => void }): React.JSX.Element {
  const [size, setSize] = useState('42')
  const [guide, setGuide] = useState(false)
  return (
    <section className="sd-page">
      <div className="sd-crumbs">Home / Running / Strada 02 – Road</div>
      <div className="sd-product">
        <div className="sd-product-photo" style={{ backgroundImage: stradaPhoto('model-stool.webp') }} />
        <div className="sd-product-info">
          <h1>Strada 02 – Road</h1>
          <span className="sd-price">€179</span>
          <div className="sd-rating">
            <b>★★★★★</b>4.8 · 126 reviews
          </div>
          <p>Foam that gives back, a knit that breathes and a sole that grips wet streets.</p>
          <div className="sd-label">
            <span>
              Colour <small>Road blue</small>
            </span>
          </div>
          <div className="sd-swatches">
            {COLOURS.map((c, i) => (
              <i key={c} className={i === 0 ? 'on' : undefined} style={{ background: c }} />
            ))}
          </div>
          <div className="sd-label">
            <span>Size</span>
            <u onClick={() => setGuide(!guide)} style={add ? { cursor: 'pointer' } : undefined}>
              Size guide
            </u>
          </div>
          {guide && (
            <div className="sd-guide">
              {GUIDE.map((c, i) => (
                <span key={i} className={i < 4 ? 'head' : undefined}>
                  {c}
                </span>
              ))}
            </div>
          )}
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
