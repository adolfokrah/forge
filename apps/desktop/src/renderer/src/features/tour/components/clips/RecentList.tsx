import { Folder } from '@phosphor-icons/react'
import { Button } from '@renderer/components/ui/button'
import { Icon } from '@renderer/components/ui/Icon'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle
} from '@renderer/components/ui/item'
import { RECENT } from '../../lib/home-demo'

/** Home's recent projects, drawn with the app's project cards, as a list under the prompt box. */
export function RecentList(): React.JSX.Element {
  return (
    <section className="mt-8 flex w-full max-w-[640px] flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-medium text-text-muted">Recent projects</h2>
      </div>
      <div className="flex flex-col gap-2">
        {RECENT.map((p) => (
          <Item
            key={p.name}
            variant="outline"
            className="flex-nowrap gap-3 rounded-[12px] border-line bg-card px-4 py-3"
          >
            <ItemMedia className="grid size-9 shrink-0 place-items-center rounded-[9px] border border-line bg-ink-2">
              <Folder aria-hidden className="size-[18px] shrink-0 text-text-faint" />
            </ItemMedia>
            <ItemContent className="min-w-0 gap-0.5">
              <ItemTitle className="w-full truncate text-[15px] font-medium text-paper">
                {p.name}
              </ItemTitle>
              <ItemDescription className="line-clamp-1 text-[13px] text-text-faint">
                {p.when} · <span className="font-mono text-[12px]">{p.path}</span>
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button
                variant="ghost"
                size="icon-sm"
                tabIndex={-1}
                className="text-text-faint hover:text-paper"
              >
                <Icon name="ellipsis" className="size-4" />
              </Button>
            </ItemActions>
          </Item>
        ))}
      </div>
    </section>
  )
}
