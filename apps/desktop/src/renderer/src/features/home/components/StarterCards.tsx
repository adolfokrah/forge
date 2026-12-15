import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'
import { STARTER_CARDS } from '../lib/starters'
import { STARTER_ICON } from '../lib/starter-icons'

/** Before the first project: four kinds of thing to make; one click fills the prompt box. */
export function StarterCards({ onPick }: { onPick: (prompt: string) => void }): React.JSX.Element {
  return (
    <div className="mt-[14px] grid w-full max-w-[640px] grid-cols-2 gap-2">
      {STARTER_CARDS.map((card) => {
        const Glyph = STARTER_ICON[card.icon]
        return (
          <Item
            key={card.title}
            asChild
            variant="outline"
            className="flex-nowrap gap-2.5 rounded-[12px] bg-ink-2 px-3 py-[11px] text-left text-text-muted hover:border-text-faint hover:text-paper"
          >
            <button type="button" onClick={() => onPick(card.prompt)}>
              <ItemMedia className="grid size-[30px] place-items-center rounded-[8px] border border-line bg-ink-3 text-paper group-has-[[data-slot=item-description]]/item:translate-y-0 group-has-[[data-slot=item-description]]/item:self-center">
                <Glyph className="size-[15px]" strokeWidth={1.6} />
              </ItemMedia>
              <ItemContent className="min-w-0 gap-0">
                <ItemTitle className="text-[13px] leading-[1.6] font-normal">
                  {card.title}
                </ItemTitle>
                <ItemDescription className="line-clamp-1 text-[11.5px] leading-[1.6] text-text-faint">
                  {card.detail}
                </ItemDescription>
              </ItemContent>
            </button>
          </Item>
        )
      })}
    </div>
  )
}
