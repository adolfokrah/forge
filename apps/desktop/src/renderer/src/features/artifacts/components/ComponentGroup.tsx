import type { ArtifactComponent } from '@shared/models'
import { PANEL_LABEL } from '../lib/classes'
import { ComponentRow } from './ComponentRow'

/** A heading and its components in the Components panel (nothing when it has none). */
export function ComponentGroup({
  label,
  list,
  selectedName,
  onUse,
  onGoTo
}: {
  label: string
  list: ArtifactComponent[]
  selectedName: string | null
  onUse: (c: ArtifactComponent) => void
  onGoTo: (name: string) => void
}): React.JSX.Element | null {
  if (!list.length) return null
  return (
    <>
      <div className={`${PANEL_LABEL} px-2`}>{label}</div>
      {list.map((c) => (
        <ComponentRow
          key={c.name}
          c={c}
          selectedName={selectedName}
          onUse={onUse}
          onGoTo={onGoTo}
        />
      ))}
    </>
  )
}
