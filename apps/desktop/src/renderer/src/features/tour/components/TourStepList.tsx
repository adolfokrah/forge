import { Tabs, TabsList, TabsTrigger } from '@renderer/components/ui/tabs'
import type { TourStep } from '../lib/steps'

/** The tour's steps down the left: number, name and what it does; the one playing is lit. */
export function TourStepList({
  steps,
  index,
  onPick
}: {
  steps: TourStep[]
  index: number
  onPick: (index: number) => void
}): React.JSX.Element {
  return (
    <Tabs
      orientation="vertical"
      value={steps[index].id}
      onValueChange={(id) => onPick(steps.findIndex((s) => s.id === id))}
    >
      <TabsList variant="line" className="w-full gap-1.5 p-0">
        {steps.map((s, i) => (
          <TabsTrigger
            key={s.id}
            value={s.id}
            className="group/step h-auto items-start gap-3 rounded-[12px] border-0 p-3 text-left whitespace-normal text-paper after:hidden hover:bg-ink-hover data-[state=active]:bg-ink-3! dark:data-[state=active]:bg-ink-3!"
          >
            <span className="grid size-6 shrink-0 place-items-center rounded-full border border-line text-[11px] font-normal text-text-muted group-data-[state=active]/step:border-0 group-data-[state=active]/step:bg-paper group-data-[state=active]/step:font-semibold group-data-[state=active]/step:text-ink">
              {i + 1}
            </span>
            <span className="min-w-0">
              <b className="block text-[13.5px] leading-[1.6] font-medium">{s.label}</b>
              <small className="block text-[12px] leading-[1.45] font-normal text-text-faint">
                {s.summary}
              </small>
            </span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
