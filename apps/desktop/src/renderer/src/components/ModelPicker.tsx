import { useEffect, useRef, useState } from 'react'
import type { ModelOption } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { useModels, currentModel } from '@renderer/stores/models'
import { useModelOptions } from '@renderer/queries/models'

const FAMILY = {
  claude: { name: 'Claude' },
  gpt: { name: 'GPT' }
} as const

/** One list of Claude and GPT models. Users pick a model, never a tool. */
export function ModelPicker({ up = false }: { up?: boolean }): React.JSX.Element {
  const { selectedId, select } = useModels()
  const { options } = useModelOptions()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = currentModel(options, selectedId)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const groups = (['claude', 'gpt'] as const).map((f) => ({
    family: f,
    items: (options ?? []).filter((m) => m.family === f)
  }))

  return (
    <div className="model-picker" ref={ref}>
      <button
        type="button"
        className="select"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        {current ? (
          <>
            <BrandIcon family={current.family} />
            {current.label}
          </>
        ) : options ? (
          'Choose a model'
        ) : (
          <>
            <Icon name="loading" spin size={12} /> Loading models…
          </>
        )}
        <Icon name="chevron-down" size={12} />
      </button>

      {open && (
        <div className={up ? 'menu up' : 'menu'} role="listbox">
          {groups.map(({ family, items }) =>
            items.length ? (
              <div key={family}>
                <div className="menu-label">{FAMILY[family].name}</div>
                {items.map((m) => (
                  <ModelRow
                    key={m.id}
                    model={m}
                    selected={m.id === current?.id}
                    onPick={() => {
                      select(m.id)
                      setOpen(false)
                    }}
                  />
                ))}
              </div>
            ) : null
          )}
        </div>
      )}
    </div>
  )
}

function ModelRow({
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
