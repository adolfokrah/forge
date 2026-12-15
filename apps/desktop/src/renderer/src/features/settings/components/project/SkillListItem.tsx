import type { Skill } from '@shared/models'
import { Item, ItemContent, ItemDescription, ItemTitle } from '@renderer/components/ui/item'

/** A skill in the list beside the editor: its name and when it's used. */
export function SkillListItem({
  skill,
  selected,
  onSelect
}: {
  skill: Skill
  selected: boolean
  onSelect: () => void
}): React.JSX.Element {
  return (
    <Item
      asChild
      data-selected={selected}
      className="mb-1 w-full rounded-[9px] px-3 py-[10px] text-left hover:bg-ink-2 data-[selected=true]:border-line data-[selected=true]:bg-ink-2"
    >
      <button type="button" aria-pressed={selected} onClick={onSelect}>
        <ItemContent className="min-w-0 gap-0">
          <ItemTitle className="text-[14px] leading-[1.6] font-medium text-paper">
            {skill.name || skill.slug}
          </ItemTitle>
          <ItemDescription className="line-clamp-1 text-[12.5px] leading-[1.45] text-text-faint">
            {skill.description}
          </ItemDescription>
        </ItemContent>
      </button>
    </Item>
  )
}
