import { Frame } from '../parts/Frame'
import { Slides } from '../parts/Slides'
import { Swap } from '../parts/Swap'
import { Dashes } from '../parts/Dashes'
import { Nav } from '../parts/Nav'

/** 4. Restaurant: giant name across the top, dish photo, menu line */
export function Restaurant(): React.JSX.Element {
  return (
    <Frame label="Osteria restaurant" className="ms-osteria">
      <Slides images={['food-1', 'food-2']} />
      <div className="ms-shade-bottom" />
      <Nav
        brand="Osteria Nove"
        links={['Menu', 'Wine', 'Private dining']}
        right={<span className="ms-osteria__cta">Book a table</span>}
      />
      <h3 className="ms-osteria__giant">OSTERIA</h3>
      <Swap
        n={2}
        className="ms-osteria__dish"
        items={[
          <>
            <em>Tonight</em>
            <strong>Spaghetti al ragù</strong>
            <span>Slow-cooked for eight hours · 19</span>
          </>,
          <>
            <em>Tonight</em>
            <strong>Tagliatelle, butter &amp; sage</strong>
            <span>Fresh egg pasta · 17</span>
          </>
        ]}
      />
      <Dashes n={2} className="ms-osteria__dashes" />
    </Frame>
  )
}
