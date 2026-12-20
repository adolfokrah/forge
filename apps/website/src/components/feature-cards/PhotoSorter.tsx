import { stradaPhoto } from '../../content/app-mock'

const SORTED: [string, number][] = [
  ['December 2026', 124],
  ['November 2026', 318],
  ['October 2026', 96]
]

const PHOTOS: [string, string][] = [
  ['run-sunset.webp', '2026-12-14 Evening run.jpg'],
  ['run-bridge.webp', '2026-12-14 Bridge.jpg'],
  ['pair-red.webp', '2026-12-12 Red pair.jpg'],
  ['model-orange.webp', '2026-12-12 Studio 1.jpg'],
  ['pair-stripes.webp', '2026-12-09 Stripes.jpg'],
  ['model-white.webp', '2026-12-09 Studio 2.jpg']
]

const HEADING =
  'px-[18px] pt-[22px] pb-[8px] text-[11px] font-medium tracking-[0.08em] text-[#8b8a87]'

/** The desktop app Forge made: Photo Sorter in a light Mac window, its photos sorted by month. */
export function PhotoSorter(): React.JSX.Element {
  return (
    <div
      className="absolute top-[60px] left-[70px] flex h-[540px] w-[860px] flex-col overflow-hidden rounded-[14px] bg-[#f4f4f3] text-[#1d1d1f]"
      style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
    >
      <div className="relative flex h-[39px] flex-none items-center border-b border-black/8 bg-[#ecebea] px-[14px]">
        <span className="flex gap-[8px]">
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => (
            <span key={c} className="size-[12px] rounded-full" style={{ background: c }} />
          ))}
        </span>
        <b className="absolute inset-x-0 text-center text-[14px] font-medium">Photo Sorter</b>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="w-[190px] flex-none border-r border-black/8 bg-[#efeeec] px-[10px] text-[14px]">
          <p className={HEADING}>SORTED</p>
          {SORTED.map(([month, n], i) => (
            <p
              key={month}
              className={`flex justify-between rounded-[6px] px-[8px] py-[7px] font-medium ${i ? '' : 'bg-[#3b7be0] text-white'}`}
            >
              {month}
              <span className={i ? 'text-[#8b8a87]' : 'text-white/75'}>{n}</span>
            </p>
          ))}
          <p className={HEADING}>FOLDERS</p>
          <p className="px-[8px] py-[7px]">Camera import</p>
          <p className="px-[8px] py-[7px]">Downloads</p>
        </div>
        <div className="flex-1 px-[20px] pt-[22px]">
          <div className="flex items-start justify-between">
            <span>
              <b className="block text-[21px] font-bold tracking-[-0.01em]">December 2026</b>
              <small className="mt-[2px] block text-[13px] text-[#77766f]">
                Renamed by date and resized to 2048 px
              </small>
            </span>
            <span className="mt-[4px] rounded-[8px] bg-[#1d1d1f] px-[14px] py-[8px] text-[13px] font-medium text-white">
              Sort a folder…
            </span>
          </div>
          <div className="mt-[16px] grid grid-cols-3 gap-[12px]">
            {PHOTOS.map(([photo, name]) => (
              <div
                key={name}
                className="overflow-hidden rounded-[8px] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
              >
                <div
                  className="h-[118px] bg-cover bg-center"
                  style={{ backgroundImage: stradaPhoto(photo) }}
                />
                <p className="px-[9px] py-[8px] text-[12px] text-[#3a3a38]">{name}</p>
              </div>
            ))}
          </div>
          <p className="mt-[12px] rounded-[8px] border-[1.5px] border-dashed border-black/15 py-[11px] text-center text-[13px] text-[#77766f]">
            Drop a folder of photos here
          </p>
        </div>
      </div>
    </div>
  )
}
