import type { Effort } from '@shared/models'
import { ToggleGroup, ToggleGroupItem } from '@renderer/components/ui/toggle-group'
import { LEVELS } from '@renderer/features/chat/lib/constants'

/** How hard the AI thinks (.mp-f): Low, Medium or High, with what more thinking costs. */
export function ThinkingLevel({
  effort,
  onChange
}: {
  effort: Effort
  onChange: (effort: string) => void
}): React.JSX.Element {
  return (
    <>
      <div className="mt-[6px] flex items-center gap-[10px] border-t border-line px-[8px] pt-[10px]">
        <span className="text-[12px] text-text-muted">Thinking</span>
        <ToggleGroup
          type="single"
          value={effort}
          onValueChange={onChange}
          spacing={0.5}
          aria-label="Thinking"
          className="grid flex-1 grid-cols-3 rounded-[8px] border border-line bg-ink p-[3px]"
        >
          {LEVELS.map((l) => (
            <ToggleGroupItem
              key={l.id}
              value={l.id}
              title={l.hint}
              className="h-auto rounded-[6px] py-[4px] text-[12px] font-normal text-text-muted hover:bg-ink-3 hover:text-paper data-[state=on]:bg-ink-3 data-[state=on]:text-paper"
            >
              {l.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <p className="px-[8px] pt-[6px] pb-[2px] text-[11.5px] leading-[1.45] text-text-faint">
        More thinking gives better results on big changes but uses more of your plan.
      </p>
    </>
  )
}
