import { Icon } from '@renderer/components/ui/Icon'
import { COMPUTER } from '@renderer/lib/osWords'
import { useAiHelpers } from '../hooks/useAiHelpers'
import { AgentCard } from './AgentCard'

/** AI helpers: Claude Code and Codex on this computer, and the model Forge builds with. */
export function AiHelpers(): React.JSX.Element {
  const { agents, checking, detect, def, options, current, select } = useAiHelpers()
  return (
    <>
      {(agents ?? []).map((a) => (
        <AgentCard
          key={a.id}
          agent={a}
          isDefault={def?.id === a.id}
          checking={checking}
          onCheck={detect}
        />
      ))}
      {!agents && (
        <p className="muted">
          <Icon name="loading" spin size={14} /> Looking for AI helpers on this {COMPUTER}…
        </p>
      )}
      <div className="setting" style={{ marginTop: 12 }}>
        <div className="lbl">AI model</div>
        <div className="desc">
          Which model builds your sites. You can also switch it in the chat.
        </div>
        <select
          aria-label="AI model"
          value={current?.id ?? ''}
          onChange={(e) => select(e.target.value)}
        >
          {(options ?? []).map((m) => (
            <option key={m.id} value={m.id} disabled={!m.available}>
              {m.label}
              {m.available ? '' : ` (${m.note ?? 'not available'})`}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}
