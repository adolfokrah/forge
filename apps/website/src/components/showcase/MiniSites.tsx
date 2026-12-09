// Live example websites for the scrolling showcase. Each is laid out at desktop size
// (1280 x 800) and scaled down to its card, so it reads like a real site in motion.
// Photos are from Unsplash (credits in public/showcase/CREDITS.md). Styles: showcase.css.
import type { CSSProperties, ReactNode } from 'react'

const IMG = (name: string) => `/showcase/${name}.jpg`

function Frame({ children, className = '', label }: { children: ReactNode; className?: string; label: string }) {
  return (
    <div role="img" aria-label={`Example site: ${label}`} className="ms-card">
      <div className={`ms-frame ${className}`}>{children}</div>
    </div>
  )
}

// Crossfading photos with a slow push-in. Two or three slides; `period` is one full loop.
function Slides({ images, className = '' }: { images: string[]; className?: string }) {
  const n = images.length
  return (
    <div className={`ms-slides ms-n${n} ${className}`}>
      {images.map((src, i) => (
        <div key={src} className="ms-slide" style={{ '--i': i } as CSSProperties}>
          <img src={IMG(src)} alt="" decoding="async" />
        </div>
      ))}
    </div>
  )
}

// Text that changes in step with the slides above.
function Swap({ items, n, className = '' }: { items: ReactNode[]; n: number; className?: string }) {
  return (
    <div className={`ms-swap ms-n${n} ${className}`}>
      {items.map((t, i) => (
        <div key={i} className="ms-swap__item" style={{ '--i': i } as CSSProperties}>
          {t}
        </div>
      ))}
    </div>
  )
}

function Dashes({ n, className = '' }: { n: number; className?: string }) {
  return (
    <div className={`ms-dashes ms-n${n} ${className}`}>
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ '--i': i } as CSSProperties} />
      ))}
    </div>
  )
}

function Nav({ brand, links, right, className = '' }: { brand: ReactNode; links: string[]; right?: ReactNode; className?: string }) {
  return (
    <div className={`ms-nav ${className}`}>
      <span className="ms-brand">{brand}</span>
      <span className="ms-links">
        {links.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </span>
      {right}
    </div>
  )
}

function Plus() {
  return <span className="ms-plus">+</span>
}

/* 1. Bakery: dark, full-bleed bread, giant serif name, product card */
function Bakery() {
  return (
    <Frame label="Levain bakery" className="ms-levain">
      <Slides images={['bakery-2', 'bakery-1']} />
      <div className="ms-shade-bottom" />
      <Nav brand="Levain" links={['Today’s bakes', 'Pre-order', 'Visit us']} right={<span className="ms-glass">Bag · 0</span>} />
      <p className="ms-levain__kicker">Baked at 5am in small batches</p>
      <h3 className="ms-levain__name">Levain</h3>
      <div className="ms-levain__card ms-glass">
        <div className="ms-levain__thumb" />
        <Swap n={2} items={[
          <><strong>Country sourdough</strong><span>1 kg · $9</span></>,
          <><strong>Seeded rye</strong><span>800 g · $8</span></>
        ]} className="ms-levain__swap" />
        <Plus />
      </div>
      <Dashes n={2} className="ms-levain__dashes" />
    </Frame>
  )
}

/* 2. Ceramics: split layout, text panel and product slideshow */
function Ceramics() {
  return (
    <Frame label="Kiln ceramics shop" className="ms-kiln">
      <Nav brand="Kiln" links={['Shop', 'Studio', 'Classes']} right={<span className="ms-kiln__bag">Bag 2</span>} />
      <div className="ms-kiln__panel">
        <p className="ms-kiln__kicker">Spring collection</p>
        <h3 className="ms-kiln__title">Thrown by hand, fired twice.</h3>
        <Swap n={3} className="ms-kiln__product" items={[
          <><span>Stoneware trio</span><span>$96</span></>,
          <><span>Ring vase</span><span>$58</span></>,
          <><span>Speckled jug</span><span>$44</span></>
        ]} />
        <span className="ms-kiln__btn">Add to bag</span>
        <Dashes n={3} className="ms-kiln__dashes" />
      </div>
      <Slides images={['clay-vases', 'ring-vase', 'hero']} className="ms-kiln__photos" />
    </Frame>
  )
}

/* 3. Hair salon: photo, outlined name, booking card and toast */
function Salon() {
  const slots = ['9:00', '10:30', '12:00', '13:30', '15:00', '16:30']
  return (
    <Frame label="Halo hair salon" className="ms-halo">
      <Slides images={['salon-2', 'salon-1']} />
      <div className="ms-shade-left" />
      <Nav brand="HALO" links={['Services', 'Stylists', 'Prices']} right={<span className="ms-halo__cta">Book now</span>} />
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

/* 4. Restaurant: giant name across the top, dish photo, menu line */
function Restaurant() {
  return (
    <Frame label="Osteria restaurant" className="ms-osteria">
      <Slides images={['food-1', 'food-2']} />
      <div className="ms-shade-bottom" />
      <Nav brand="Osteria Nove" links={['Menu', 'Wine', 'Private dining']} right={<span className="ms-osteria__cta">Book a table</span>} />
      <h3 className="ms-osteria__giant">OSTERIA</h3>
      <Swap n={2} className="ms-osteria__dish" items={[
        <><em>Tonight</em><strong>Spaghetti al ragù</strong><span>Slow-cooked for eight hours · 19</span></>,
        <><em>Tonight</em><strong>Tagliatelle, butter &amp; sage</strong><span>Fresh egg pasta · 17</span></>
      ]} />
      <Dashes n={2} className="ms-osteria__dashes" />
    </Frame>
  )
}

/* 5. Photographer: black, landscapes crossfading, counter */
function Photographer() {
  return (
    <Frame label="North Light photography" className="ms-north">
      <Slides images={['land-1', 'land-2', 'land-3']} />
      <div className="ms-shade-bottom" />
      <Nav brand="NORTH LIGHT" links={['Work', 'Prints', 'Journal', 'Contact']} />
      <Swap n={3} className="ms-north__caption" items={[
        <><strong>Ridge, first light</strong><span>Dolomites, 2025</span></>,
        <><strong>Before the storm</strong><span>Julian Alps, 2024</span></>,
        <><strong>Blue hour</strong><span>Caucasus, 2025</span></>
      ]} />
      <Swap n={3} className="ms-north__count" items={['01 / 03', '02 / 03', '03 / 03']} />
      <Dashes n={3} className="ms-north__dashes" />
    </Frame>
  )
}

/* 6. Architect: editorial white, photo left, project list right */
function Architect() {
  return (
    <Frame label="Studio Arc architects" className="ms-arc">
      <Nav brand="Studio Arc" links={['Projects', 'Practice', 'Contact']} />
      <Slides images={['arch-1', 'arch-2']} className="ms-arc__photo" />
      <div className="ms-arc__side">
        <p className="ms-arc__kicker">Selected projects</p>
        <ol className="ms-arc__list">
          <li className="ms-arc__item" style={{ '--i': 0 } as CSSProperties}>
            <span>House among oaks</span>
            <span>Porto, 2025</span>
          </li>
          <li className="ms-arc__item" style={{ '--i': 1 } as CSSProperties}>
            <span>Ochre apartments</span>
            <span>Madrid, 2024</span>
          </li>
          <li>
            <span>Library extension</span>
            <span>Lyon, 2023</span>
          </li>
          <li>
            <span>Studio on the dunes</span>
            <span>Comporta, 2022</span>
          </li>
        </ol>
        <p className="ms-arc__note">Calm buildings, made of few materials and a lot of light.</p>
      </div>
    </Frame>
  )
}

/* 7. Running club: photo, huge condensed type, next-run card */
function RunClub() {
  return (
    <Frame label="Pace running club" className="ms-pace">
      <Slides images={['run-2', 'run-1']} />
      <div className="ms-shade-left" />
      <Nav brand="PACE" links={['Runs', 'Routes', 'Members']} right={<span className="ms-pace__cta">Join free</span>} />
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

/* 8. Coffee roaster: split, subscription picker */
function Coffee() {
  return (
    <Frame label="Daybreak coffee roasters" className="ms-day">
      <Nav brand="Daybreak" links={['Coffee', 'Subscribe', 'Cafés']} right={<span className="ms-day__bag">Bag · 1</span>} />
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

export const miniSitesTop = [Bakery, Ceramics, Salon, Restaurant]
export const miniSitesBottom = [Photographer, Architect, RunClub, Coffee]
