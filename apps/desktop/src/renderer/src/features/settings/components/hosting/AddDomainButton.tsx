import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { ADD_ROW } from '../../lib/classes'
import type { SiteEntry } from '../../hooks/useHostingPage'
import { useAddDomainMenu } from '../../hooks/useAddDomainMenu'
import { Plus } from 'lucide-react'

/** "+ Add another domain": pick which site it's for, then connect it there. */
export function AddDomainButton({
  sites,
  label,
  onPick
}: {
  sites: SiteEntry[]
  label: string
  onPick: (projectId: string, anchor: HTMLElement) => void
}): React.JSX.Element {
  const { trigger, pick } = useAddDomainMenu(onPick)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button ref={trigger} variant="outline" className={`${ADD_ROW} mt-[10px]`}>
          <Plus className="size-[14px]" strokeWidth={1.8} /> {label}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>For which site?</DropdownMenuLabel>
        {sites.map((s) => (
          <DropdownMenuItem key={s.project.id} onSelect={() => pick(s.project.id)}>
            {s.site?.name ?? s.project.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
