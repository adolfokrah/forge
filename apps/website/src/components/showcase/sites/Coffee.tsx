import { Frame } from '../parts/Frame'
import { Slides } from '../parts/Slides'
import { Nav } from '../parts/Nav'

/** 8. Coffee roaster: split, subscription picker */
export function Coffee(): React.JSX.Element {
  return (
    <Frame label="Daybreak coffee roasters" className="ms-day">
      <Nav
        brand="Daybreak"
        links={['Coffee', 'Subscribe', 'Cafés']}
        right={<span className="ms-day__bag">Bag · 1</span>}
      />
      <div className="ms-day__panel">
        <p className="ms-day__kicker">Roasted Monday, at your door Thursday</p>
        <h3 className="ms-day__title">Fresh coffee, every other week.</h3>
        <div className="ms-day__toggle">
          <span className="ms-day__knob" />
          <span>Whole bean</span>
          <span>Ground</span>
        </div>
        <div className="ms-day__sizes">
          <span>250 g</span>
          <span className="is-on">500 g</span>
          <span>1 kg</span>
        </div>
        <div className="ms-day__buy">
          <span>$21 / delivery</span>
          <span className="ms-day__btn">Start subscription</span>
        </div>
      </div>
      <Slides images={['coffee-1']} className="ms-day__photo" />
    </Frame>
  )
}
