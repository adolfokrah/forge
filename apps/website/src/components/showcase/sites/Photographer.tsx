import { Frame } from '../parts/Frame'
import { Slides } from '../parts/Slides'
import { Swap } from '../parts/Swap'
import { Dashes } from '../parts/Dashes'
import { Nav } from '../parts/Nav'

/** 5. Photographer: black, landscapes crossfading, counter */
export function Photographer(): React.JSX.Element {
  return (
    <Frame label="North Light photography" className="ms-north">
      <Slides images={['land-1', 'land-2', 'land-3']} />
      <div className="ms-shade-bottom" />
      <Nav brand="NORTH LIGHT" links={['Work', 'Prints', 'Journal', 'Contact']} />
      <Swap
        n={3}
        className="ms-north__caption"
        items={[
          <>
            <strong>Ridge, first light</strong>
            <span>Dolomites, 2025</span>
          </>,
          <>
            <strong>Before the storm</strong>
            <span>Julian Alps, 2024</span>
          </>,
          <>
            <strong>Blue hour</strong>
            <span>Caucasus, 2025</span>
          </>
        ]}
      />
      <Swap n={3} className="ms-north__count" items={['01 / 03', '02 / 03', '03 / 03']} />
      <Dashes n={3} className="ms-north__dashes" />
    </Frame>
  )
}
