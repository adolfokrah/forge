import type { SiteAnalytics } from '@shared/models'
import { cn } from '@renderer/lib/cn'
import { byVisitors } from '../lib/analytics-format'
import { countryName } from '../lib/geo'
import { Widget } from './Widget'
import { WorldMap } from './WorldMap'
import { TopList } from './TopList'

/** Where visitors come from: the map and the top countries or cities beside it. */
export function PlacesRow({
  data,
  place,
  setPlace
}: {
  data: SiteAnalytics
  place: 'countries' | 'cities'
  setPlace: (place: 'countries' | 'cities') => void
}): React.JSX.Element {
  return (
    <div className="dd-row dd-row-map">
      <Widget
        title="Where visitors come from"
        sub={`visitors by ${place === 'countries' ? 'country' : 'city'}`}
        actions={
          <div className="dd-range" role="tablist" aria-label="Show by">
            {(['countries', 'cities'] as const).map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={place === p}
                className={cn(place === p && 'on')}
                onClick={() => setPlace(p)}
              >
                {p === 'countries' ? 'Countries' : 'Cities'}
              </button>
            ))}
          </div>
        }
      >
        <WorldMap
          mode={place}
          rows={byVisitors(data.visits?.countries)}
          cities={(data.visits?.cities ?? []).map((c) => ({
            ...c,
            visits: c.visitors ?? c.visits
          }))}
        />
      </Widget>
      <Widget title={place === 'countries' ? 'Top countries' : 'Top cities'}>
        {place === 'countries' ? (
          <TopList
            rows={byVisitors(data.visits?.countries)
              .filter((c) => c.key !== 'XX')
              .slice(0, 10)}
            empty="No visitors yet."
            label={countryName}
          />
        ) : (
          <TopList
            rows={(data.visits?.cities ?? []).slice(0, 10).map((c) => ({
              key: `${c.key}|${c.country}`,
              visits: c.visitors ?? c.visits
            }))}
            empty="No cities yet. Cities are counted from today."
            label={(k) => {
              const [city, country] = k.split('|')
              return `${city}, ${countryName(country)}`
            }}
          />
        )}
      </Widget>
    </div>
  )
}
