import { Check } from '@phosphor-icons/react'
import type { ModelOption } from '@shared/models'
import { Badge } from '@renderer/components/ui/badge'
import { Item } from '@renderer/components/ui/item'
import { cn } from '@renderer/lib/cn'
import { isRecommended, shortModelLabel } from '@renderer/lib/model-picker'

/** One model in the picker's right pane (.md): its name, Free and Recommended tags, a check when picked. */
export function ModelRow({
  model,
  selected,
  onPick
}: {
  model: ModelOption
  selected: boolean
  onPick: () => void
}): React.JSX.Element {
  return (
    <Item
      asChild
      className={cn(
        'flex-nowrap gap-[10px] rounded-[9px] px-[10px] py-[9px] text-left hover:bg-ink-3',
        selected && 'border-line bg-ink-3'
      )}
    >
      <button type="button" role="radio" aria-checked={selected} onClick={onPick}>
        <span className="min-w-0 flex-1">
          <b className="text-[14.5px] font-medium">{shortModelLabel(model.label)}</b>
          {model.free && (
            <Badge
              variant="secondary"
              className="ml-[8px] h-auto rounded-full px-[7px] py-px align-[1px] text-[11.5px] font-medium"
            >
              Free
            </Badge>
          )}
          {model.images && (
            <Badge
              variant="secondary"
              className="ml-[8px] h-auto rounded-full px-[7px] py-px align-[1px] text-[11.5px] font-medium"
            >
              Images
            </Badge>
          )}
          {isRecommended(model) && (
            <Badge className="ml-[8px] h-auto rounded-full px-[7px] py-px align-[1px] text-[11.5px] font-medium">
              Recommended
            </Badge>
          )}
        </span>
        {selected && <Check className="size-3 flex-none text-paper" />}
      </button>
    </Item>
  )
}
