import { useState } from 'react'
import { MOCK_MENU } from '../../content/app-mock'
import { DesktopIcon, ExternalIcon, PenIcon, PhoneIcon } from './mock-icons'

/** The Preview tab: an address bar and Ama's bakery website, which works when clicked. */
export function MockPreview(): React.JSX.Element {
  const [phone, setPhone] = useState(false)
  const [annotate, setAnnotate] = useState(false)
  const [orders, setOrders] = useState(0)
  const [showMenu, setShowMenu] = useState(false)

  return (
    <>
      <div className="urlwrap">
        <div className="url">
          <span>←</span><span>→</span><span>↻</span>
          <div className="field"><b>localhost</b>/</div>
          <button type="button" className={`annb ${annotate ? 'on' : ''}`} aria-pressed={annotate} onClick={() => setAnnotate(!annotate)}>
            <PenIcon />Annotate
          </button>
          <span className="vtg">
            <button type="button" className={`vb ${phone ? 'on' : ''}`} aria-label="Phone size" aria-pressed={phone} onClick={() => setPhone(true)}>
              <PhoneIcon />
            </button>
            <button type="button" className={`vb ${phone ? '' : 'on'}`} aria-label="Desktop size" aria-pressed={!phone} onClick={() => setPhone(false)}>
              <DesktopIcon />
            </button>
          </span>
          <span className="vb ext" title="Open in your browser"><ExternalIcon /></span>
        </div>
      </div>
      <div className={`view bake ${phone ? 'phone' : ''}`}>
        <nav>
          <b>Ama’s Bakery</b>
          <span className="lk">
            <span>Menu</span><span>Visit</span>
            <span className="order">{orders ? `Pickup order (${orders})` : 'Order for pickup'}</span>
          </span>
        </nav>
        <div className="bh">
          <div>
            <span className="kick">Osu, Accra · from 6am</span>
            <h1>Bread baked before the city wakes.</h1>
            <p>Sourdough, sugar bread and meat pies, out of the oven at six. Most mornings we sell out by noon.</p>
            <div className="cta">
              <button type="button" className="btn sm" onClick={() => setShowMenu(true)}>See today’s menu</button>
              <span className="btn-secondary">Get directions</span>
            </div>
          </div>
          <div className="loaf" aria-hidden="true"><i /><i /><i /></div>
        </div>
        <div className={`menu-list ${showMenu ? 'hl' : ''}`}>
          {MOCK_MENU.map((m) => (
            <button key={m.name} type="button" onClick={() => setOrders((n) => n + 1)} aria-label={`Add ${m.name} to the pickup order`}>
              <b>{m.name}</b><span>{m.price}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  )
}
