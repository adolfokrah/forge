import { Frame } from '../parts/Frame'
import { Slides } from '../parts/Slides'
import { Nav } from '../parts/Nav'

/** 3. Hair salon: photo, outlined name, booking card and toast */
export function Salon(): React.JSX.Element {
  const slots = ['9:00', '10:30', '12:00', '13:30', '15:00', '16:30']
  return (
    <Frame label="Halo hair salon" className="ms-halo">
      <Slides images={['salon-2', 'salon-1']} />
      <div className="ms-shade-left" />
      <Nav
        brand="HALO"
        links={['Services', 'Stylists', 'Prices']}
        right={<span className="ms-halo__cta">Book now</span>}
      />
      <h3 className="ms-halo__title">
        Hair that
        <br />
        feels like you.
      </h3>
      <p className="ms-halo__sub">Cuts, colour and care in a calm, bright studio.</p>
      <div className="ms-halo__card">
        <div className="ms-halo__head">
          <span>Saturday, 14 June</span>
          <span className="ms-halo__who">with Ama</span>
        </div>
        <div className="ms-halo__slots">
          {slots.map((s, i) => (
            <span key={s} className={i === 3 ? 'is-pick' : ''}>
              {s}
            </span>
          ))}
        </div>
        <span className="ms-halo__confirm">Confirm 13:30</span>
      </div>
      <div className="ms-toast">Booked. See you Saturday at 13:30.</div>
    </Frame>
  )
}
