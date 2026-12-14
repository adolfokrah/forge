import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon } from '@renderer/components/ui/Icon'
import { BrandIcon } from '@renderer/components/ui/BrandIcon'
import { useModelPicker } from '@renderer/hooks/useModelPicker'
import { FAMILY } from '@renderer/lib/model-families'
import { ModelRow } from './ModelRow'

/** One list of AI models, grouped by maker. Users pick a model, never a tool. */
export function ModelPicker({ up = false }: { up?: boolean }): React.JSX.Element {
  const { select, options, open, setOpen, ref, menuRef, current, groups } = useModelPicker()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [place, setPlace] = useState<React.CSSProperties>({})

  // A viewport-constrained popover: never taller than the space around the trigger,
  // and it scrolls inside instead of growing the window.
  const position = (): void => {
    const r = buttonRef.current?.getBoundingClientRect()
    if (!r) return
    const width = Math.min(Math.max(r.width, 300), window.innerWidth - 16)
    const left = Math.min(Math.max(8, r.right - width), window.innerWidth - width - 8)
    const below = window.innerHeight - r.bottom - 8
    const above = r.top - 8
    const upward = (up || below < 320) && above > below
    setPlace(
      upward
        ? {
            left,
            width,
            top: 'auto',
            bottom: window.innerHeight - r.top + 6,
            maxHeight: Math.max(160, above)
          }
        : {
            left,
            width,
            top: r.bottom + 6,
            bottom: 'auto',
            maxHeight: Math.max(160, below)
          }
    )
  }

  useLayoutEffect(() => {
    if (open) position()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <div className="model-picker" ref={ref}>
      <button
        ref={buttonRef}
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

      {open &&
        createPortal(
          <div
            ref={menuRef}
            className="menu model-menu"
            role="listbox"
            style={{
              position: 'fixed',
              zIndex: 1000,
              right: 'auto',
              ...place,
              overflowY: 'auto',
              overscrollBehavior: 'contain'
            }}
            onScroll={(e) => e.stopPropagation()}
          >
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
          </div>,
          document.body
        )}
    </div>
  )
}
