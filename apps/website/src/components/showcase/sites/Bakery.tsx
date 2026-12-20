import { IMG } from '../../../lib/showcase-image'
import { Frame } from '../parts/Frame'
import { Slides } from '../parts/Slides'
import { Swap } from '../parts/Swap'
import { Dashes } from '../parts/Dashes'
import { Nav } from '../parts/Nav'
import { Plus } from '../parts/Plus'

/** 1. Bakery: dark, full-bleed bread, giant serif name, product card */
export function Bakery(): React.JSX.Element {
  return (
    <Frame label="Levain bakery" className="ms-levain">
      <Slides images={['bakery-2', 'bakery-1']} />
      <div className="ms-shade-bottom" />
      <Nav
        brand="Levain"
        links={['Today’s bakes', 'Pre-order', 'Visit us']}
        right={<span className="ms-glass">Bag · 0</span>}
      />
      <p className="ms-levain__kicker">Baked at 5am in small batches</p>
      <h3 className="ms-levain__name">Levain</h3>
      <div className="ms-levain__card ms-glass">
        <img className="ms-levain__thumb" src={IMG('bakery-1')} alt="" loading="lazy" decoding="async" />
        <Swap
          n={2}
          items={[
            <>
              <strong>Country sourdough</strong>
              <span>1 kg · $9</span>
            </>,
            <>
              <strong>Seeded rye</strong>
              <span>800 g · $8</span>
            </>
          ]}
          className="ms-levain__swap"
        />
        <Plus />
      </div>
      <Dashes n={2} className="ms-levain__dashes" />
    </Frame>
  )
}
