import type { ArtifactComponent } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import type { Instance } from '../types'
import { InstanceProp } from './InstanceProp'

/** A component selected in a frame: its variant and properties, like a design tool. */
export function InstancePanel({
  inst,
  component,
  onSet,
  onGoTo,
  onDetach,
  onChat,
  onBack
}: {
  inst: Instance
  component: ArtifactComponent | undefined
  onSet: (attr: string, value: string | null) => void
  onGoTo: () => void
  onDetach: () => void
  onChat: () => void
  onBack: () => void
}): React.JSX.Element {
  const variants = component?.variants ?? []
  return (
    <div className="art-instance">
      <h3>
        <Icon name="symbol-class" />
        <span className="grow">{component?.title ?? inst.name}</span>
        <button type="button" className="icon-btn" title="Back to the frame" onClick={onBack}>
          <Icon name="close" size={13} />
        </button>
      </h3>
      <div className="muted small">
        {`<c-${inst.name}>`}
        {component?.source ? ` · ${component.source}` : ''}
      </div>
      {!component && (
        <div className="msg-error small">
          This component is gone. Detach it to keep what it shows.
        </div>
      )}
      {variants.length > 1 && (
        <label className="art-field">
          <span>Variant</span>
          <select
            className="input"
            value={inst.attrs.variant ?? variants[0]}
            onChange={(e) =>
              onSet('variant', e.target.value === variants[0] ? null : e.target.value)
            }
          >
            {variants.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </label>
      )}
      {(component?.props ?? []).map((p) => (
        <InstanceProp
          key={`${inst.frame}-${inst.index}-${p}`}
          name={p}
          value={inst.attrs[p]}
          fallback={component?.defaults[p] ?? ''}
          onSet={(v) => onSet(p, v)}
        />
      ))}
      <div className="art-instance-actions">
        <button type="button" className="btn" onClick={onGoTo} disabled={!component}>
          <Icon name="go-to-file" size={13} /> Go to main component
        </button>
        <button type="button" className="btn" onClick={onChat}>
          <Icon name="comment" size={13} /> Add to chat
        </button>
        <button
          type="button"
          className="btn"
          onClick={onDetach}
          title="Make it plain HTML in this frame only"
        >
          <Icon name="debug-disconnect" size={13} /> Detach
        </button>
      </div>
      <div className="muted small">
        Changes to the main component show up in every frame that uses it.
      </div>
    </div>
  )
}
