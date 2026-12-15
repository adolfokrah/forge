import { DotsThree as Ellipsis } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'

/** A secret's "⋯" menu: show or hide its value, change it, or remove it. */
export function SecretMenu({
  name,
  shown,
  onToggleShown,
  onEdit,
  onRemove
}: {
  name: string
  shown: boolean
  onToggleShown: () => void
  onEdit: () => void
  onRemove: () => void
}): React.JSX.Element {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label={`More for ${name}`}
          className="text-text-faint hover:text-paper"
        >
          <Ellipsis className="size-[15px]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onToggleShown}>
          {shown ? 'Hide value' : 'Show value'}
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onEdit}>Change value</DropdownMenuItem>
        <DropdownMenuItem onSelect={onRemove}>Remove</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
