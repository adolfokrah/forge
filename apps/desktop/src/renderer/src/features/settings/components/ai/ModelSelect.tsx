import type { ModelOption } from '@shared/models'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@renderer/components/ui/select'
import { AGENT_TILE } from '@renderer/features/setup/lib/tiles'

/** The model new chats start with, each shown with its AI's tile. */
export function ModelSelect({
  models,
  current,
  onSelect
}: {
  models: ModelOption[]
  current: ModelOption | null
  onSelect: (id: string) => void
}): React.JSX.Element {
  return (
    <Select value={current?.id ?? ''} onValueChange={onSelect}>
      <SelectTrigger
        size="sm"
        aria-label="AI model"
        className="gap-2 px-[10px] text-[12.5px] text-paper"
      >
        <SelectValue placeholder="Pick a model" />
      </SelectTrigger>
      <SelectContent align="end">
        {models.map((m) => (
          <SelectItem key={m.id} value={m.id} className="text-[12.5px]">
            <img src={AGENT_TILE[m.agent]} alt="" className="size-4 rounded-[4px]" />
            {m.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
