import { CardStage } from './CardStage'
import { WorldMap } from './WorldMap'

const STATS = [
  { label: 'Right now', value: '14', sub: 'People on the site in the last 5 minutes', live: true },
  { label: 'Visitors', value: '3,050', sub: 'Last 7 days' },
  { label: 'Page views', value: '6,405', sub: 'Last 7 days' },
  { label: 'Countries', value: '4', sub: 'Where visitors were' }
]

const COUNTRIES: [string, string, number][] = [
  ['Germany', '1,620', 100],
  ['Netherlands', '940', 58],
  ['United Kingdom', '710', 44],
  ['United States of America', '520', 32]
]

const PANEL = 'rounded-[12px] border border-(--am-line) bg-(--am-ink-2)'

/** The feature visual for seeing who visits: live and weekly counts, a map and the top countries. */
export const VisitorsCard = (): React.JSX.Element => (
  <CardStage
    fade="right"
    zoom={1.3}
    origin="left 15%"
    label="Forge's Analytics: live visitors, visitor counts and a world map of where they come from"
  >
    <div className="absolute top-[90px] left-[63px] grid w-[855px] grid-cols-4 gap-[11px]">
      {STATS.map((s) => (
        <div key={s.label} className={`${PANEL} px-[15px] pt-[14px] pb-[15px]`}>
          <p className="text-[14px] text-(--am-faint)">{s.label}</p>
          <p className="mt-[8px] flex items-center gap-[8px] text-[25px] leading-none">
            {s.live && (
              <span className="size-[10px] rounded-full bg-(--am-brand) shadow-[0_0_0_4px_rgb(47_113_227/0.3)]" />
            )}
            {s.value}
          </p>
          <p className="mt-[11px] truncate text-[14px] text-(--am-muted)">{s.sub}</p>
        </div>
      ))}
    </div>
    <div className={`${PANEL} absolute top-[240px] left-[63px] h-[328px] w-[563px]`}>
      <div className="flex items-center px-[15px] pt-[14px] text-[15px]">
        <b className="font-medium">Where visitors come from</b>
        <span className="ml-[10px] flex-1 text-(--am-faint)">visitors by country</span>
        <span className="flex rounded-[10px] border border-(--am-line) bg-(--am-ink) p-[3px] text-[14px]">
          <span className="rounded-[7px] bg-(--am-ink-3) px-[9px] py-[4px]">Countries</span>
          <span className="px-[9px] py-[4px] text-(--am-muted)">Cities</span>
        </span>
      </div>
      <WorldMap className="absolute top-[64px] left-[45px] h-[220px] w-[490px]" />
      <div className="absolute bottom-[16px] left-[18px] flex items-center gap-[10px] text-[13px] text-(--am-faint)">
        0
        <span className="flex gap-[1px]">
          {['#24324f', '#283f6b', '#2c4f8f', '#305fb3', '#3b7be0'].map((c) => (
            <span
              key={c}
              className="h-[7px] w-[20px] first:rounded-l-full last:rounded-r-full"
              style={{ background: c }}
            />
          ))}
        </span>
        1,620
      </div>
    </div>
    <div
      className={`${PANEL} absolute top-[240px] left-[637px] h-[328px] w-[281px] px-[14px] pt-[14px]`}
    >
      <b className="text-[15px] font-medium">Top countries</b>
      <div className="mt-[11px] flex flex-col gap-[5px]">
        {COUNTRIES.map(([name, n, share]) => (
          <div key={name} className="relative flex h-[31px] items-center px-[9px] text-[15px]">
            <span
              className="absolute inset-y-0 left-0 rounded-[6px] bg-(--am-ink-3)"
              style={{ width: `${share}%` }}
            />
            <span className="relative flex-1">{name}</span>
            <b className="relative font-medium">{n}</b>
          </div>
        ))}
      </div>
    </div>
  </CardStage>
)
