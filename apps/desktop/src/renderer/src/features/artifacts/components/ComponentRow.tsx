import type { ArtifactComponent } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'

/** One component in the Components panel: drag it onto a frame, click it, or go to its sheet. */
export function ComponentRow({
  c,
  selectedName,
  onUse,
  onGoTo
}: {
  c: ArtifactComponent
  selectedName: string | null
  onUse: (c: ArtifactComponent) => void
  onGoTo: (name: string) => void
}): React.JSX.Element {
  return (
    <div
      className="art-comp"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(
          'application/x-forge-component',
          JSON.stringify({ name: c.name, title: c.title })
        )
        e.dataTransfer.effectAllowed = 'copy'
      }}
      onClick={() => onUse(c)}
      title={selectedName ? `Use it in “${selectedName}”` : 'Add to your message'}
    >
      <Icon name="symbol-class" size={13} />
      <span className="grow">
        {c.title}
        <small>
          {c.variants.length > 1 ? `${c.variants.length} variants` : 'one variant'}
          {c.usedIn.length ? ` · in ${c.usedIn.length} frame${c.usedIn.length > 1 ? 's' : ''}` : ''}
        </small>
      </span>
      <button
        type="button"
        className="icon-btn"
        title="Show the main component"
        onClick={(e) => {
          e.stopPropagation()
          onGoTo(c.name)
        }}
      >
        <Icon name="go-to-file" size={13} />
      </button>
    </div>
  )
}
