import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { NeonEmpty } from '@renderer/features/neon/components/NeonEmpty'
import { EXAMPLES } from '../lib/constants'

/** Before the site has a database: what makes one, and things to ask for. */
export function DatabaseEmpty({
  setDraft
}: {
  setDraft: (text: string) => void
}): React.JSX.Element {
  return (
    <NeonEmpty
      art={<Icon name="database" className="size-7 text-text-faint" />}
      title="No database yet"
      text="Forge creates it in your Neon account the first time you ask for something that saves data. Try one of these:"
    >
      <div className="flex w-full flex-col gap-2">
        {EXAMPLES.map((e) => (
          <Button
            key={e}
            variant="outline"
            className="h-auto justify-start gap-2 rounded-[10px] bg-ink px-3 py-[9px] text-left text-[13.5px] font-normal whitespace-normal text-text-muted hover:text-paper"
            onClick={() => setDraft(e)}
          >
            <Icon name="comment" className="text-text-faint" />
            <span>{e}</span>
          </Button>
        ))}
      </div>
    </NeonEmpty>
  )
}
