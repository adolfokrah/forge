import { Button } from '@renderer/components/ui/button'
import { Input } from '@renderer/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@renderer/components/ui/popover'
import { cn } from '@renderer/lib/cn'
import { BAR_ACTION, FIELD } from '../lib/classes'

/** "Mix…" for several frames: say what to take from which, and the AI makes a new one. */
export function MixPopover({
  mixWhat,
  setMixWhat,
  onMix
}: {
  mixWhat: string
  setMixWhat: (text: string) => void
  onMix: () => void
}): React.JSX.Element {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" className={BAR_ACTION} title="Mix these frames into a new one">
          Mix…
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" sideOffset={10} className="flex w-[300px] gap-1.5 p-2">
        <Input
          autoFocus
          aria-label="What to mix"
          className={cn(FIELD, 'flex-1')}
          placeholder="e.g. this layout with that one's colours"
          value={mixWhat}
          onChange={(e) => setMixWhat(e.target.value)}
          onKeyDown={(e) => {
            e.stopPropagation()
            if (e.key === 'Enter') onMix()
          }}
        />
        <Button className="h-[30px] rounded-[7px] px-3 text-[12px]" onClick={onMix}>
          Mix
        </Button>
      </PopoverContent>
    </Popover>
  )
}
