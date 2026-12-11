import { Frame } from '../parts/Frame'
import { Slides } from '../parts/Slides'
import { Swap } from '../parts/Swap'
import { Dashes } from '../parts/Dashes'
import { Nav } from '../parts/Nav'

/** 2. Ceramics: split layout, text panel and product slideshow */
export function Ceramics(): React.JSX.Element {
  return (
    <Frame label="Kiln ceramics shop" className="ms-kiln">
      <Nav
        brand="Kiln"
        links={['Shop', 'Studio', 'Classes']}
        right={<span className="ms-kiln__bag">Bag 2</span>}
      />
      <div className="ms-kiln__panel">
        <p className="ms-kiln__kicker">Spring collection</p>
        <h3 className="ms-kiln__title">Thrown by hand, fired twice.</h3>
        <Swap
          n={3}
          className="ms-kiln__product"
          items={[
            <>
              <span>Stoneware trio</span>
              <span>$96</span>
            </>,
            <>
              <span>Ring vase</span>
              <span>$58</span>
            </>,
            <>
              <span>Speckled jug</span>
              <span>$44</span>
            </>
          ]}
        />
        <span className="ms-kiln__btn">Add to bag</span>
        <Dashes n={3} className="ms-kiln__dashes" />
      </div>
      <Slides images={['clay-vases', 'ring-vase', 'hero']} className="ms-kiln__photos" />
    </Frame>
  )
}
