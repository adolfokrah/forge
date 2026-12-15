import type { ArtifactComponent } from '@shared/models'
import { Cube as Box, FileMagnifyingGlass as FileSearch } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'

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
      role="button"
      tabIndex={0}
      draggable
      className="group flex cursor-grab items-center gap-2 rounded-[7px] px-2 py-1.5 text-[13.5px] text-text-muted hover:bg-ink-3 hover:text-paper"
      onDragStart={(e) => {
        e.dataTransfer.setData(
          'application/x-forge-component',
          JSON.stringify({ name: c.name, title: c.title })
        )
        e.dataTransfer.effectAllowed = 'copy'
      }}
      onClick={() => onUse(c)}
      onKeyDown={(e) => e.key === 'Enter' && onUse(c)}
      title={selectedName ? `Use it in “${selectedName}”` : 'Add to your message'}
    >
      <Box className="size-3.5 shrink-0 text-text-faint" />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{c.title}</span>
        <small className="block truncate text-[12px] text-text-faint">
          {c.variants.length > 1 ? `${c.variants.length} variants` : 'one variant'}
          {c.usedIn.length ? ` · in ${c.usedIn.length} frame${c.usedIn.length > 1 ? 's' : ''}` : ''}
        </small>
      </span>
      <Button
        variant="ghost"
        size="icon-xs"
        className="size-6 text-text-faint opacity-0 group-hover:opacity-100"
        title="Show the main component"
        onClick={(e) => {
          e.stopPropagation()
          onGoTo(c.name)
        }}
      >
        <FileSearch className="size-3.5" />
      </Button>
    </div>
  )
}
