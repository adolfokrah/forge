import { Icon } from '@renderer/components/ui/Icon'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { useModelPicker } from '@renderer/hooks/useModelPicker'
import { FAMILY } from '@renderer/lib/model-families'
import { ModelRow } from './ModelRow'

/** One list of AI models, grouped by maker. Users pick a model, never a tool. */
export function ModelPicker({ up = false }: { up?: boolean }): React.JSX.Element {
  const { select, options, open, setOpen, ref, current, groups } = useModelPicker()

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
            <span className="select-label">{current.label}</span>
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
