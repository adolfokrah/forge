import { Button } from '@renderer/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@renderer/components/ui/tabs'
import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'
import { cn } from '@renderer/lib/cn'
import { FAMILIES, type Family, type PlanRow } from '@renderer/lib/model-picker'

/** The model picker's left pane (.mp-l): "Your AI plans", each signed in or with Add. */
export function ModelPlans({
  plans,
  family,
  onShow,
  onSetUp
}: {
  plans: PlanRow[]
  family: Family
  onShow: (family: string) => void
  onSetUp: () => void
}): React.JSX.Element {
  return (
    <Tabs
      value={family}
      onValueChange={onShow}
      orientation="vertical"
      className="min-h-0 flex-col gap-0 overflow-y-auto border-r border-line bg-ink p-[8px]"
    >
      <h6 className="px-[8px] py-[6px] text-[12px] font-medium text-text-faint">Your AI plans</h6>
      <TabsList className="h-auto w-full flex-col items-stretch gap-[2px] bg-transparent p-0">
        {plans.map((r) => {
          const agent = FAMILIES.find((f) => f.family === r.family)?.agent ?? 'claude'
          return (
            <TabsTrigger
              key={r.family}
              value={r.family}
              className="h-auto gap-[10px] rounded-[8px] border-0 p-[8px] text-left text-[14px] font-normal text-paper hover:bg-ink-3 data-[state=active]:bg-ink-3 data-[state=active]:shadow-none dark:text-paper dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-ink-3"
            >
              <img
                src={AGENT_TILE[agent]}
                alt=""
                className={cn('size-[26px] rounded-[7px]', !r.ready && 'opacity-55 grayscale')}
              />
              <span className="min-w-0 flex-1">
                {r.name}
                <small className="block truncate text-[12.5px] leading-[1.4] text-text-faint">
                  {r.status}
                </small>
              </span>
              {!r.ready && (
                <Button
                  asChild
                  variant="outline"
                  size="xs"
                  className="h-auto rounded-full px-[8px] py-[2px] text-[12.5px] font-normal"
                >
                  <span
                    role="button"
                    tabIndex={-1}
                    onClick={(e) => {
                      e.stopPropagation()
                      onSetUp()
                    }}
                  >
                    Add
                  </span>
                </Button>
              )}
            </TabsTrigger>
          )
        })}
      </TabsList>
    </Tabs>
  )
}
