import { CaretDown, Check } from '@phosphor-icons/react'
import { MOCK_EFFORTS, MOCK_PLANS } from '../../content/app-mock'
import { useMenu } from '../../hooks/useMenu'
import type { useModelChoice } from '../../hooks/useModelChoice'
import { MENU, MENU_LABEL, MENU_OPTION, SELECT } from './classes'

/** The chat box's model button and picker: AI plans on the left, models and thinking on the right. */
export function ModelPicker({ choice }: { choice: ReturnType<typeof useModelChoice> }): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  const { plan, model, effort } = choice
  return (
    <span className="relative inline-flex min-w-0" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        className={`${SELECT} min-w-0 max-w-full ${menu.open ? 'bg-(--am-ink-3) text-(--am-paper)' : ''}`}
        aria-expanded={menu.open}
        aria-label={`Model: ${model}, ${effort} thinking`}
        onClick={menu.toggle}
      >
        <img src={plan.tile} alt="" className="size-[15px] shrink-0 rounded-[4px]" />
        <span className="truncate">
          {model}
          <span className="text-(--am-faint)"> · {effort}</span>
        </span>
        <CaretDown className="size-[10px] text-(--am-faint)" />
      </button>
      {menu.open && (
        <div ref={menu.menuRef} className={`${MENU} bottom-9 -left-2 grid w-[540px] grid-cols-[190px_1fr] gap-1.5`}>
          <div className="border-r border-(--am-line) pr-1.5">
            <div className={MENU_LABEL}>Your AI plans</div>
            {MOCK_PLANS.map((p) => (
              <button
                key={p.name}
                type="button"
                className={`${MENU_OPTION} items-center ${p === plan ? 'bg-(--am-ink-3)' : ''}`}
                onClick={() => choice.choosePlan(p)}
              >
                <img src={p.tile} alt="" className="size-[22px] shrink-0 rounded-[6px]" />
                <span className="min-w-0">
                  <span className="block">{p.name}</span>
                  <small className="block text-[12px] text-(--am-faint)">{p.account}</small>
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-col">
            <div className={MENU_LABEL}>{plan.name} models</div>
            {plan.models.map((m) => (
              <button
                key={m.name}
                type="button"
                className={`${MENU_OPTION} ${m.name === model ? 'bg-(--am-ink-3)' : ''}`}
                onClick={() => {
                  choice.chooseModel(m.name)
                  menu.close()
                }}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    {m.name}
                    {m.tag && (
                      <span className="rounded-full bg-(--am-paper) px-1.5 text-[11px] font-medium text-(--am-ink)">{m.tag}</span>
                    )}
                  </span>
                  <small className="block text-[12px] text-(--am-faint)">{m.note}</small>
                </span>
                {m.name === model && <Check className="mt-0.5 size-3.5" />}
              </button>
            ))}
            <div className="mt-auto flex items-center gap-2 border-t border-(--am-line) px-2 pt-2 pb-1">
              <span className="text-[13px] text-(--am-faint)">Thinking</span>
              <div className="ml-auto grid grid-cols-3 gap-0.5 rounded-[8px] border border-(--am-line) bg-(--am-ink) p-[3px]">
                {MOCK_EFFORTS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    aria-pressed={e === effort}
                    onClick={() => choice.chooseEffort(e)}
                    className={`rounded-[6px] px-2.5 py-0.5 text-[12.5px] ${e === effort ? 'bg-(--am-ink-3) text-(--am-paper)' : 'text-(--am-muted)'}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </span>
  )
}
