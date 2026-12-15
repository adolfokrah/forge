import { Check } from 'lucide-react'
import { CommandItem } from '@renderer/components/ui/command'
import { cn } from '@renderer/lib/cn'
import { isForgePage } from '../lib/pages'
import type { usePagePicker } from '../hooks/usePagePicker'
import type { PageItem } from '../types'
import { PageIcon } from './PageIcon'
import { PageRowInput } from './PageRowInput'
import { PageRowMenu } from './PageRowMenu'

/** One page in the picker: click to show it, drag to reorder, drop frames on it, ⋯ or right-click for more. */
export function PagePickerRow({
  p,
  current,
  picker
}: {
  p: PageItem
  current: string
  picker: ReturnType<typeof usePagePicker>
}): React.JSX.Element {
  const own = !isForgePage(p.id)
  const on = p.id === current
  return (
    <CommandItem
      value={p.id}
      data-page-id={p.id}
      data-testid="page-row"
      data-current={on || undefined}
      className={cn(
        'group/row gap-[9px] px-2 py-1.5 text-[13.5px] leading-5 text-text-muted data-[selected=true]:bg-ink-3 data-[selected=true]:text-paper [&_svg]:size-3.5',
        on && 'bg-ink-3 text-paper',
        picker.dragId === p.id && 'opacity-50'
      )}
      draggable={own && picker.renaming !== p.id && picker.routing !== p.id}
      onDragStart={(e) => {
        picker.setDragId(p.id)
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('application/x-forge-page', p.id)
      }}
      onDragEnd={() => picker.setDragId(null)}
      onDragOver={(e) => {
        if (e.dataTransfer.types.includes('application/x-forge-page')) e.preventDefault()
      }}
      onDrop={() => picker.dropOn(p.id)}
      onSelect={() => picker.choose(p.id)}
      onContextMenu={(e) => {
        e.preventDefault()
        picker.setMenu(p.id)
      }}
    >
      <PageIcon page={p} />
      {picker.renaming === p.id ? (
        <PageRowInput
          value={p.name}
          label="Page name"
          onDone={(name) => picker.rename(p.id, name ?? '')}
        />
      ) : picker.routing === p.id ? (
        <PageRowInput
          value={p.route ?? ''}
          placeholder="/pricing"
          label="Site address"
          onDone={(to) => (to === null ? picker.setRouting(null) : picker.route(p.id, to))}
        />
      ) : (
        <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
          <span className="truncate">{p.name}</span>
          {p.route && <small className="truncate text-[12px] text-text-faint">{p.route}</small>}
        </span>
      )}
      <em className="text-[12.5px] not-italic text-text-faint">{p.count}</em>
      {on && <Check className="-ml-0.5 size-[11px]! text-paper" strokeWidth={2} />}
      {(own || picker.canDelete(p.id)) && <PageRowMenu p={p} picker={picker} />}
    </CommandItem>
  )
}
