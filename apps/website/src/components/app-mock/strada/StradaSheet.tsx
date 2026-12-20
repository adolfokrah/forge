import { STRADA_PRODUCTS, STRADA_TILES, stradaPhoto, type BoardFrameBody } from '../../../content/app-mock'
import { StradaCard } from './StradaCard'
import { StradaFooter } from './StradaFooter'
import { StradaNav } from './StradaNav'
import { StradaNewsletter } from './StradaNewsletter'
import { StradaTile } from './StradaTiles'

/** One variant on a component sheet: its name in purple, then the piece. */
function Cell({ name, children }: { name: string; children: React.ReactNode }): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3">
      <span className="font-mono text-[13px] text-[#9747ff]">{name}</span>
      <div>{children}</div>
    </div>
  )
}

const SHEETS: Record<string, { title: string; tag: string }> = {
  'cmp-button': { title: 'Button', tag: '<c-button> · src/components/Button.tsx' },
  'cmp-header': { title: 'Header', tag: '<c-header> · src/components/Header.tsx' },
  'cmp-card': { title: 'Product card', tag: '<c-product-card> · src/components/ProductCard.tsx' },
  'cmp-promo': { title: 'Promo card', tag: '<c-promo> · src/components/Promo.tsx' },
  'cmp-sizes': { title: 'Size picker', tag: '<c-sizes> · src/components/SizePicker.tsx' },
  'cmp-footer': { title: 'Footer', tag: '<c-footer> · src/components/Footer.tsx' },
  'cmp-tile': { title: 'Activity tile', tag: '<c-activity-tile> · src/components/ActivityTile.tsx' },
  'cmp-news': { title: 'Newsletter', tag: '<c-newsletter> · src/components/Newsletter.tsx' }
}

/** A component sheet on the board's Components page: every variant of one Strada component. */
export function StradaSheet({ body }: { body: BoardFrameBody }): React.JSX.Element {
  const sheet = SHEETS[body]
  return (
    <div className="sd px-12 pt-10 pb-12">
      <div className="mb-7 flex items-baseline gap-3 text-[#9747ff]">
        <h1 style={{ fontSize: 26, letterSpacing: '-0.02em' }}>{sheet.title}</h1>
        <small className="font-mono text-[13px] opacity-75">{sheet.tag}</small>
      </div>
      <div className="flex flex-wrap items-start gap-x-10 gap-y-7">
        {body === 'cmp-button' && (
          <>
            <Cell name="primary"><span className="sd-btn">Shop now</span></Cell>
            <Cell name="pill"><span className="sd-bag" style={{ padding: '10px 18px' }}>Bag 2</span></Cell>
            <Cell name="add"><span className="sd-btn" style={{ background: '#0d0d0d' }}>Add to bag</span></Cell>
            <Cell name="done"><span className="sd-btn" style={{ background: '#2f8a4c' }}>Added ✓</span></Cell>
            <Cell name="link"><b className="text-[14px] tracking-[0.04em] uppercase">Explore collection →</b></Cell>
          </>
        )}
        {body === 'cmp-header' && (
          <div className="w-full border border-[#ececec]">
            <StradaNav bag={2} />
          </div>
        )}
        {body === 'cmp-card' && (
          <>
            {STRADA_PRODUCTS.slice(0, 3).map((p, i) => (
              <Cell key={p.name} name={i === 0 ? 'with bag button' : i === 1 ? 'default' : 'sale'}>
                <div className="w-[280px]">
                  <StradaCard product={p} bagButton={i === 0} />
                </div>
              </Cell>
            ))}
          </>
        )}
        {body === 'cmp-promo' && (
          <Cell name="default">
            <div className="sd-promo" style={{ position: 'static', width: 460, border: '1px solid #ececec' }}>
              <div style={{ backgroundImage: stradaPhoto('model-orange.webp') }} />
              <span>
                <small>Summer drop</small>The Strada 02 collection<b>Explore collection →</b>
              </span>
            </div>
          </Cell>
        )}
        {body === 'cmp-sizes' && (
          <Cell name="EU 42 picked">
            <div className="sd-sizes" style={{ width: 640 }}>
              {['40', '41', '42', '43', '44', '45', '46', '47'].map((s) => (
                <i key={s} className={s === '42' ? 'on' : undefined}>EU {s}</i>
              ))}
            </div>
          </Cell>
        )}
        {body === 'cmp-footer' && (
          <div className="w-full border border-[#ececec]">
            <StradaFooter />
          </div>
        )}
        {body === 'cmp-tile' &&
          STRADA_TILES.map((t) => (
            <Cell key={t.name} name={t.name === 'Road running' ? 'default' : t.name.toLowerCase()}>
              <div className="sd-tiles w-[270px]" style={{ display: 'block' }}>
                <StradaTile tile={t} />
              </div>
            </Cell>
          ))}
        {body === 'cmp-news' && (
          <div className="w-full [&_.sd-news]:m-0">
            <StradaNewsletter />
          </div>
        )}
      </div>
    </div>
  )
}
