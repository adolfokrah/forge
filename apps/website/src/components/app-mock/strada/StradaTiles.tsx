import { STRADA_TILES, stradaPhoto, type StradaPageId } from '../../../content/app-mock'
import { linkTo } from './linkTo'

/** "Shop by activity": three big photo tiles, each opening the shop. */
export function StradaTiles({ go }: { go?: (page: StradaPageId) => void }): React.JSX.Element {
  return (
    <section className="sd-sec">
      <div className="sd-best-head">
        <h2>Shop by activity</h2>
      </div>
      <div className="sd-tiles">
        {STRADA_TILES.map((t) => (
          <StradaTile key={t.name} tile={t} go={go} />
        ))}
      </div>
    </section>
  )
}

/** One activity tile: a photo with its name and how many pairs. */
export function StradaTile({
  tile,
  go
}: {
  tile: (typeof STRADA_TILES)[number]
  go?: (page: StradaPageId) => void
}): React.JSX.Element {
  return (
    <div
      className="sd-tile"
      style={{ backgroundImage: stradaPhoto(tile.photo) }}
      {...linkTo(go && (() => go('shop')))}
    >
      <span>
        <b>{tile.name}</b>
        <small>{tile.count}</small>
      </span>
      <i>Shop →</i>
    </div>
  )
}
