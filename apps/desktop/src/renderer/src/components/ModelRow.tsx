import type { ModelOption } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'

/** One model in the model picker's list. */
export function ModelRow({
  model,
  selected,
  onPick
}: {
  model: ModelOption
  selected: boolean
  onPick: () => void
}): React.JSX.Element {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      disabled={!model.available}
      className="menu-row"
      onClick={onPick}
    >
      <BrandIcon family={model.family} />
      <span className="menu-text">
        {model.label}
        {model.note && <small>{model.note}</small>}
      </span>
      {selected && <Icon name="check" size={14} />}
    </button>
  )
}
