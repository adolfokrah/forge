import { Frame } from '../parts/Frame'
import { Slides } from '../parts/Slides'
import { Dashes } from '../parts/Dashes'
import { Nav } from '../parts/Nav'

/** 7. Running club: photo, huge condensed type, next-run card */
export function RunClub(): React.JSX.Element {
  return (
    <Frame label="Pace running club" className="ms-pace">
      <Slides images={['run-2', 'run-1']} />
      <div className="ms-shade-left" />
      <Nav
        brand="PACE"
        links={['Runs', 'Routes', 'Members']}
        right={<span className="ms-pace__cta">Join free</span>}
      />
      <h3 className="ms-pace__big">
        RUN
        <br />
        WITH US
      </h3>
      <div className="ms-pace__card">
        <p className="ms-pace__label">Next run</p>
        <p className="ms-pace__when">Sunday · 7:00</p>
        <p className="ms-pace__what">10K river loop · all paces</p>
        <div className="ms-pace__going">
          <span className="ms-pace__dots">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span className="ms-pace__count">
            <span>38</span>
            <span>39</span>
          </span>
          <span>going</span>
        </div>
      </div>
      <Dashes n={2} className="ms-pace__dashes" />
    </Frame>
  )
}
