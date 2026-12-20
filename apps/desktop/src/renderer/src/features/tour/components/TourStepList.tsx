import { Tabs, TabsList, TabsTrigger } from '@renderer/components/ui/tabs'
import { cn } from '@renderer/lib/cn'

/**
 * The tour's steps in a row above the clip: number and name, with a thin bar under each
 * that fills as its clip plays (full for the ones already seen). Also the row of the
 * "What's new" dialog.
 */
export function TourStepList({
  steps,
  index,
  played,
  onPick
}: {
  steps: { id: string; label: string }[]
  index: number
  /** How much of the playing clip has played, 0 to 1. */
  played: number
  onPick: (index: number) => void
}): React.JSX.Element {
  return (
    <Tabs
      value={steps[index].id}
      onValueChange={(id) => onPick(steps.findIndex((s) => s.id === id))}
    >
      <TabsList
        variant="line"
        className="grid h-auto w-full gap-2 p-0"
        style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
      >
        {steps.map((s, i) => (
          <TabsTrigger
            key={s.id}
            value={s.id}
            className="group/step h-auto flex-col items-stretch gap-2 rounded-[8px] border-0 px-0 pt-1 pb-0 text-left text-[13.5px] font-normal text-text-faint shadow-none after:hidden hover:text-paper data-[state=active]:bg-transparent data-[state=active]:text-paper dark:data-[state=active]:bg-transparent"
          >
            <span className="flex items-center gap-2">
              <span className="grid size-5 shrink-0 place-items-center rounded-full border border-line text-[11.5px] group-data-[state=active]/step:border-paper group-data-[state=active]/step:bg-paper group-data-[state=active]/step:font-semibold group-data-[state=active]/step:text-ink">
                {i + 1}
              </span>
              <span className="truncate">{s.label}</span>
            </span>
            <span className="block h-[3px] overflow-hidden rounded-[2px] bg-ink-3">
              <span
                className={cn('block h-full rounded-[2px] bg-paper', i > index && 'w-0')}
                style={
                  i === index
                    ? { width: `${played * 100}%` }
                    : i < index
                      ? { width: '100%' }
                      : undefined
                }
              />
            </span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
