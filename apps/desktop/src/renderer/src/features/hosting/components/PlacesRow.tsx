import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import type { Place } from '../lib/analytics-format'
import { SEGMENT, SEGMENT_ITEM } from '../lib/analytics-classes'
import type { AnalyticsView } from '../hooks/useAnalytics'
import { AnalyticsPanel } from './AnalyticsPanel'
import { BarList } from './BarList'
import { WorldMap } from './WorldMap'

/** Where visitors come from: the world map, and the top countries or cities beside it. */
export function PlacesRow({
  view,
  place,
  setPlace
}: {
  view: AnalyticsView
  place: Place
  setPlace: (place: Place) => void
}): React.JSX.Element {
  const byCountry = place === 'countries'
  return (
    <div className="grid grid-cols-1 gap-2 @[720px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <AnalyticsPanel
        title="Where visitors come from"
        sub={`visitors by ${byCountry ? 'country' : 'city'}`}
        aside={
          <ToggleGroup
            type="single"
            value={place}
            onValueChange={(v) => v && setPlace(v as Place)}
            aria-label="Show by"
            className={SEGMENT}
          >
            <ToggleGroupItem value="countries" className={SEGMENT_ITEM}>
              Countries
            </ToggleGroupItem>
            <ToggleGroupItem value="cities" className={SEGMENT_ITEM}>
              Cities
            </ToggleGroupItem>
          </ToggleGroup>
        }
      >
        <WorldMap mode={place} rows={view.map.countries} cities={view.map.cities} />
      </AnalyticsPanel>
      <AnalyticsPanel title={byCountry ? 'Top countries' : 'Top cities'}>
        {byCountry ? (
          <BarList rows={view.lists.countries} empty="No visitors yet." />
        ) : (
          <BarList rows={view.lists.cities} empty="No cities yet. Cities are counted from today." />
        )}
      </AnalyticsPanel>
    </div>
  )
}
