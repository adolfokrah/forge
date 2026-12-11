import { Icon } from '@renderer/components/ui/Icon'
import { PERKS } from '../../lib/bakery'

/** Three reasons to come in. */
export function BakeryPerks(): React.JSX.Element {
  return (
    <section className="bk-perks">
      {PERKS.map((p) => (
        <div key={p.title}>
          <Icon name={p.icon} size={18} />
          <b>{p.title}</b>
          <small>{p.text}</small>
        </div>
      ))}
    </section>
  )
}
