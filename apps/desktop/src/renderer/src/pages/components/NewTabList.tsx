import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Kbd, KbdGroup } from '@renderer/components/ui/kbd'
import type { NewTabOption } from '../hooks/useNewTabOptions'

/** The pane with nothing open: the tabs it can open, as a list in its middle. */
export function NewTabList({ options }: { options: NewTabOption[] }): React.JSX.Element {
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center p-6">
      <nav aria-label="Open a tab" className="flex w-full max-w-[320px] flex-col gap-[2px]">
        {options.map((o) => (
          <Button
            key={o.id}
            variant="ghost"
            className="h-9 justify-start gap-[10px] px-3 text-[14px] font-normal text-text-muted hover:text-paper [&_svg]:size-4"
            aria-label={o.label}
            onClick={o.open}
          >
            <Icon name={o.icon} /> {o.label}
            {o.keys && (
              <KbdGroup className="ml-auto gap-0">
                {o.keys.map((k) => (
                  <Kbd key={k} className="h-auto min-w-0 bg-transparent px-[1px] text-text-faint">
                    {k}
                  </Kbd>
                ))}
              </KbdGroup>
            )}
          </Button>
        ))}
      </nav>
    </div>
  )
}
