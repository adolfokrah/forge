import type { FigmaScreen } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Item } from '@renderer/components/ui/item'
import { Spinner } from '@renderer/components/ui/spinner'

/** One screen in the Figma picker: its picture (or a spinner), name, hint and size. */
export function FigmaScreenCard({
  screen: s,
  thumb,
  picked,
  onToggle
}: {
  screen: FigmaScreen
  /** undefined while loading, null when there is no picture. */
  thumb: string | null | undefined
  picked: boolean
  onToggle: () => void
}): React.JSX.Element {
  return (
    <Item
      asChild
      variant="outline"
      data-picked={picked}
      className="min-w-0 flex-col flex-nowrap items-stretch gap-1 rounded-[10px] border-line bg-ink p-1.5 text-left hover:border-text-faint data-[picked=true]:border-paper"
    >
      <button type="button" data-testid="figma-screen" aria-pressed={picked} onClick={onToggle}>
        <span className="relative grid h-[120px] place-items-center overflow-hidden rounded-[6px] bg-ink-3 text-text-faint">
          {thumb ? (
            <img src={thumb} alt="" className="max-h-full max-w-full object-contain" />
          ) : thumb === undefined ? (
            <Spinner />
          ) : (
            <Icon name="symbol-color" />
          )}
          {picked && (
            <Icon
              name="pass-filled"
              className="absolute top-1.5 right-1.5 size-[18px] text-paper"
            />
          )}
        </span>
        <span className="truncate px-0.5 text-[13.5px] text-paper">{s.name}</span>
        {s.hint && (
          <span className="line-clamp-2 px-0.5 text-[12.5px] text-text-muted">“{s.hint}”</span>
        )}
        <small className="truncate px-0.5 text-[12px] text-text-faint">
          {s.page} · {s.width}×{s.height}
        </small>
      </button>
    </Item>
  )
}
