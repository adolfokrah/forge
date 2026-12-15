import type { ArtifactComponent } from '@shared/models'
import { ArrowsClockwise as RefreshCw } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { cn } from '@renderer/lib/cn'
import { FIELD, FLOAT_CARD, PANEL_NOTE } from '../lib/classes'
import { useComponentsPanel } from '../hooks/useComponentsPanel'
import { ComponentGroup } from './ComponentGroup'
import { PanelHeader } from './PanelHeader'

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
  const row = { selectedName, onUse, onGoTo }
  return (
    <div
      data-board-panel
      aria-label="Components"
      className={cn(
        FLOAT_CARD,
        'absolute bottom-[66px] left-1/2 z-[32] flex max-h-[min(460px,calc(100%-140px))] w-[min(340px,calc(100%-32px))] -translate-x-1/2 flex-col gap-2 p-3'
      )}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <PanelHeader title="Components" onClose={onClose} />
      {components.length > 0 && (
        <Input
          aria-label="Find a component"
          className={FIELD}
          placeholder="Find a component"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
        />
      )}
      <div className="-mx-1 min-h-0 flex-1 overflow-y-auto">
        <ComponentGroup
          label="Primitives"
          list={shown.filter((c) => c.kind === 'primitive')}
          {...row}
        />
        <ComponentGroup
          label="Built from them"
          list={shown.filter((c) => c.kind === 'composite')}
          {...row}
        />
        {!components.length && (
          <p className={cn(PANEL_NOTE, 'px-1')}>
            No components yet. Rebuild them from your site, or select an element in a frame and
            press Make component.
          </p>
        )}
      </div>
      <Button variant="outline" size="sm" onClick={onRebuild}>
        <RefreshCw className="size-3.5" /> Rebuild from my site
      </Button>
      <p className={PANEL_NOTE}>
        {selectedName
          ? `Click one to use it in “${selectedName}”, or drag it onto any frame.`
          : 'Drag one onto a frame, or click it to add it to your message.'}
      </p>
    </div>
  )
}
