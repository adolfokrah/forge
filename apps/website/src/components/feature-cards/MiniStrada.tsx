import { STRADA_PRODUCTS, stradaPhoto } from '../../content/app-mock'

/** The page's own width; it's shrunk to whatever the card shows. */
const BASE = 700

export type MiniPage = 'home' | 'product' | 'sale'

const LINKS = ['Shop', 'Running', 'Stories', 'Bag (0)']

function Nav(): React.JSX.Element {
  return (
    <div className="flex h-[35px] items-center justify-between border-b border-black/10 px-[24px]">
      <b className="text-[11px] font-semibold tracking-[0.32em]">STRADA</b>
      <span className="flex gap-[14px] text-[8px] text-[#6c6c6c]">
        {LINKS.map((l) => (
          <span key={l}>{l}</span>
        ))}
      </span>
    </div>
  )
}

/** Four product photos in a row, as the home and sale pages show them. */
function Tiles({ height }: { height: number }): React.JSX.Element {
  return (
    <div className="grid grid-cols-4 gap-[10px] px-[24px]">
      {STRADA_PRODUCTS.map((p) => (
        <div
          key={p.name}
          className="rounded-[4px] bg-cover bg-center"
          style={{ height, backgroundImage: stradaPhoto(p.photo) }}
        />
      ))}
    </div>
  )
}

function Home(): React.JSX.Element {
  return (
    <>
      <div className="relative h-[281px]">
        <div className="absolute top-[53px] left-[24px] w-[230px]">
          <p className="text-[8px] font-semibold tracking-[0.25em] text-[#a3541f]">
            NEW · STRADA AIR
          </p>
          <h1 className="mt-[10px] text-[40px] leading-none font-semibold tracking-[-0.045em]">
            Run further.
          </h1>
          <p className="mt-[10px] text-[11px] leading-[1.4] text-[#444]">
            The lightest shoe we’ve ever made, for the long way home.
          </p>
          <span className="mt-[14px] inline-block rounded-full bg-[#1c1917] px-[13px] py-[6px] text-[8px] font-semibold text-white">
            Shop Strada Air
          </span>
        </div>
        <div
          className="absolute top-0 right-0 bottom-0 left-[377px] bg-cover bg-center"
          style={{ backgroundImage: stradaPhoto('run-bridge.webp') }}
        />
      </div>
      <div className="mt-[17px]">
        <Tiles height={160} />
      </div>
    </>
  )
}

function Product(): React.JSX.Element {
  return (
    <div className="grid grid-cols-[1.15fr_1fr] gap-[30px] px-[24px] pt-[20px]">
      <div
        className="h-[290px] rounded-[6px] bg-cover bg-center"
        style={{ backgroundImage: stradaPhoto('pair-stripes.webp') }}
      />
      <div className="pt-[40px]">
        <p className="text-[8px] text-[#6c6c6c]">Road running</p>
        <h1 className="mt-[6px] text-[24px] leading-none font-semibold tracking-[-0.03em]">
          Strada 02
        </h1>
        <p className="mt-[8px] text-[11px] font-semibold">€179</p>
        <p className="mt-[8px] w-[190px] text-[8px] leading-[1.5] text-[#6c6c6c]">
          Cushioned for long runs, light enough for race day.
        </p>
        <span className="mt-[12px] flex gap-[5px]">
          {['40', '41', '42', '43', '44'].map((s) => (
            <span
              key={s}
              className="grid size-[18px] place-items-center rounded-full border border-black/15 text-[6.5px]"
            >
              {s}
            </span>
          ))}
        </span>
        <span className="mt-[12px] inline-block rounded-full bg-[#1c1917] px-[13px] py-[6px] text-[8px] font-semibold text-white">
          Add to bag
        </span>
      </div>
    </div>
  )
}

function Sale(): React.JSX.Element {
  return (
    <>
      <div className="mt-[26px]">
        <Tiles height={182} />
      </div>
    </>
  )
}

/** Strada's pages (home, product, sale) drawn small for the feature cards, `width` wide and cut to `height`. */
export function MiniStrada({
  page,
  width,
  height
}: {
  page: MiniPage
  width: number
  height: number
}): React.JSX.Element {
  const scale = width / BASE
  return (
    <div className="relative overflow-hidden bg-[#f6f2ec]" style={{ width, height }}>
      <div
        className="absolute top-0 left-0 origin-top-left text-[#1c1917]"
        style={{
          width: BASE,
          height: height / scale,
          transform: `scale(${scale})`,
          fontFamily: 'Archivo, system-ui, sans-serif'
        }}
      >
        {page === 'sale' && (
          <div className="flex h-[34px] items-center justify-center gap-[10px] bg-[#c2410c] text-[9px] font-medium text-white">
            Summer sale · 25% off the Strada 02
            <span className="rounded-full bg-white px-[9px] py-[3px] text-[8px] font-semibold text-[#c2410c]">
              Shop the sale
            </span>
          </div>
        )}
        <Nav />
        {page === 'home' ? <Home /> : page === 'product' ? <Product /> : <Sale />}
      </div>
    </div>
  )
}
