import { Button } from '@renderer/components/ui/button'
import { STARTERS } from '../lib/starters'

/** Example projects under Home's prompt box; one click fills the box. */
export function StarterChips({ onPick }: { onPick: (prompt: string) => void }): React.JSX.Element {
  return (
    <div className="mt-[14px] flex max-w-[640px] flex-wrap justify-center gap-1.5">
      {STARTERS.map(([label, prompt]) => (
        <Button
          key={label}
          variant="outline"
          className="h-auto rounded-full px-3 py-[5px] text-[13.5px] font-normal text-text-muted hover:text-paper"
          onClick={() => onPick(prompt)}
        >
          {label}
        </Button>
      ))}
    </div>
  )
}
