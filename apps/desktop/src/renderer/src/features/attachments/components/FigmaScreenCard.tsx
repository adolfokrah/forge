import type { FigmaScreen } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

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
    <button
      type="button"
      className={cn('figma-screen', picked && 'on')}
      aria-pressed={picked}
      onClick={onToggle}
    >
      <span className="figma-thumb">
        {thumb ? (
          <img src={thumb} alt="" />
        ) : thumb === undefined ? (
          <Icon name="loading" spin />
        ) : (
          <Icon name="symbol-color" />
        )}
        {picked && <Icon name="pass-filled" className="figma-check" size={18} />}
      </span>
      <span className="figma-name">{s.name}</span>
      {s.hint && <span className="figma-hint">“{s.hint}”</span>}
      <small>
        {s.page} · {s.width}×{s.height}
      </small>
    </button>
  )
}
