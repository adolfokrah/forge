import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

/** A folding group in the side list ("In this project", "Recommended"); hidden when empty. */
export function Section({
  title,
  list,
  render
}: {
  title: string
  list: ConnectorInfo[]
  render: (c: ConnectorInfo) => React.JSX.Element
}): React.JSX.Element | null {
  if (!list.length) return null
  return (
    <details className="cx-group" open>
      <summary>
        <Icon name="chevron-right" />
        {title}
        <span className="badge">{list.length}</span>
      </summary>
      {list.map(render)}
    </details>
  )
}
