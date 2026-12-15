import { ArrowsDownUp as ArrowUpDown, MagnifyingGlass as Search } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@renderer/components/ui/input-group'
import type { ProjectSort } from '../lib/project-list'

/** The Projects page's top: its title, search, order and New project. */
export function ProjectsHeader({
  query,
  setQuery,
  sort,
  setSort,
  onNew
}: {
  query: string
  setQuery: (q: string) => void
  sort: ProjectSort
  setSort: (s: ProjectSort) => void
  onNew: () => void
}): React.JSX.Element {
  return (
    <header className="flex flex-wrap items-center gap-3">
      <h1 className="flex-1 text-[28px] leading-[1.2] font-normal tracking-[-0.02em] text-paper">
        Projects
      </h1>
      <InputGroup className="h-9 w-[240px]">
        <InputGroupAddon>
          <Search className="size-[15px] text-text-faint" />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search projects"
          placeholder="Search projects"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </InputGroup>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            title="Order"
            aria-label="Order"
            className="text-text-muted"
          >
            <ArrowUpDown className="size-[16px]" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuLabel className="text-[12.5px] text-text-faint">Order by</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={sort} onValueChange={(v) => setSort(v as ProjectSort)}>
            <DropdownMenuRadioItem value="recent">Last active</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="name">Name</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <Button size="sm" onClick={onNew}>
        New project
      </Button>
    </header>
  )
}
