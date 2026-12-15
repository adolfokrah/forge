import type { Artifacts } from '@shared/models'
import { FileText, Plus } from '@phosphor-icons/react'
import { DropdownMenuItem, DropdownMenuSeparator } from '@renderer/components/ui/dropdown-menu'
import { isForgePage } from '../lib/pages'

/** Move to…: the person's other pages, and a new one. Notes go with the frames. */
export function MoveToItems({
  pages,
  page,
  onMove,
  onNew
}: {
  pages: Artifacts['pages']
  page: string
  onMove: (to: string) => Promise<void>
  /** Makes a new page and returns its id. */
  onNew: () => Promise<string | null>
}): React.JSX.Element {
  const to = pages.filter((p) => p.id !== page && !isForgePage(p.id))
  return (
    <>
      {to.map((p) => (
        <DropdownMenuItem key={p.id} onSelect={() => void onMove(p.id)}>
          <FileText /> {p.name}
        </DropdownMenuItem>
      ))}
      {to.length > 0 && <DropdownMenuSeparator />}
      <DropdownMenuItem
        onSelect={async () => {
          const id = await onNew()
          if (id) await onMove(id)
        }}
      >
        <Plus /> New page
      </DropdownMenuItem>
    </>
  )
}
