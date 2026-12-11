import type { ArtifactComponent } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useComponentsPanel } from '../hooks/useComponentsPanel'
import { ComponentRow } from './ComponentRow'

/* ---------- components ---------- */

/** The Components panel (from the dock): drag a component onto a frame, or click it. */
export function ComponentsPanel({
  components,
  onClose,
  onUse,
  onGoTo,
  onRebuild,
  selectedName
}: {
  components: ArtifactComponent[]
  onClose: () => void
  onUse: (c: ArtifactComponent) => void
  onGoTo: (name: string) => void
  onRebuild: () => void
  selectedName: string | null
}): React.JSX.Element {
  const { q, setQ, shown } = useComponentsPanel(components)
  const group = (kind: ArtifactComponent['kind'], label: string): React.JSX.Element | null => {
    const list = shown.filter((c) => c.kind === kind)
    if (!list.length) return null
    return (
      <>
        <div className="section-label">{label}</div>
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
  return (
    <div className="art-images art-components" onMouseDown={(e) => e.stopPropagation()}>
      <div className="art-images-head">
        <b>Components</b>
        <button type="button" className="icon-btn" title="Close" onClick={onClose}>
          <Icon name="close" size={14} />
        </button>
      </div>
      {components.length > 0 && (
        <input
          className="input art-comp-search"
          placeholder="Find a component"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      )}
      <div className="art-comp-list">
        {group('primitive', 'Primitives')}
        {group('composite', 'Built from them')}
        {!components.length && (
          <div className="muted small">
            No components yet. Rebuild them from your site, or select an element in a frame and
            press Make component.
          </div>
        )}
      </div>
      <button type="button" className="btn" onClick={onRebuild}>
        <Icon name="refresh" size={13} /> Rebuild from my site
      </button>
      <div className="muted small">
        {selectedName
          ? `Click one to use it in “${selectedName}”, or drag it onto any frame.`
          : 'Drag one onto a frame, or click it to add it to your message.'}
      </div>
    </div>
  )
}
