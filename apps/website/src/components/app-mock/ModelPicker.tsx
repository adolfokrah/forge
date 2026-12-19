import { MOCK_EFFORTS, MOCK_PLANS } from '../../content/app-mock'
import { useMenu } from '../../hooks/useMenu'
import type { useModelChoice } from '../../hooks/useModelChoice'
import { Chevron } from './mock-icons'

/** The composer's model picker: AI plans on the left, their models and thinking level on the right. */
export function ModelPicker({ choice }: { choice: ReturnType<typeof useModelChoice> }): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  const { plan, model, effort } = choice
  return (
    <span className="anchor" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        className={`sel ${menu.open ? 'open' : ''}`}
        aria-expanded={menu.open}
        aria-label={`Model: ${model}, ${effort} thinking`}
        onClick={menu.toggle}
      >
        <img className="tile" src={plan.tile} alt="" />
        {model} <span className="eff">· {effort}</span>
        <Chevron />
      </button>
      {menu.open && (
        <div className="mp" ref={menu.menuRef}>
          <div className="mp-l">
            <h6>Your AI plans</h6>
            {MOCK_PLANS.map((p) => (
              <button
                key={p.name}
                type="button"
                className={`pv ${p === plan ? 'on' : ''} ${p.signedIn ? '' : 'off'}`}
                onClick={() => choice.choosePlan(p)}
              >
                <img className="tile" src={p.tile} alt="" />
                <div className="tx">{p.name}<small>{p.account}</small></div>
                {!p.signedIn && <span className="add">Add</span>}
              </button>
            ))}
          </div>
          <div className="mp-r">
            <div className="mp-h">
              <span>{plan.name} models</span>
              <span className="lim"><i style={{ width: '38%' }} /></span>
              <span className="lt">38% of this week</span>
            </div>
            {plan.models.map((m) => (
              <button
                key={m.name}
                type="button"
                className={`md ${m.name === model ? 'on' : ''}`}
                onClick={() => {
                  choice.chooseModel(m.name)
                  menu.close()
                }}
              >
                <div className="tx">
                  <b>{m.name}</b>
                  {m.tag && <span className="tagx">{m.tag}</span>}
                  <small>{m.note}</small>
                </div>
                {m.name === model && <span className="ck">✓</span>}
              </button>
            ))}
            <div className="mp-f">
              <span className="fl">Thinking</span>
              <div className="seg">
                {MOCK_EFFORTS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    className={e === effort ? 'on' : ''}
                    aria-pressed={e === effort}
                    onClick={() => choice.chooseEffort(e)}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
            <div className="mp-n">More thinking gives better results on big changes but uses more of your plan.</div>
          </div>
        </div>
      )}
    </span>
  )
}
