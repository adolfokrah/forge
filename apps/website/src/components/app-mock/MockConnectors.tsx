import { ArrowLeft, CaretRight, MagnifyingGlass, Plus } from '@phosphor-icons/react'
import { connectorLogo, MOCK_CONNECTOR_CATEGORIES, type MockConnector } from '../../content/app-mock-pages'
import { useMockConnectors, type ConnectorState } from '../../hooks/useMockConnectors'

const PILL = 'rounded-full px-[10px] py-[5px] text-[13.5px] text-(--am-muted) hover:bg-(--am-ink-3) hover:text-(--am-paper)'
const PILL_ON = 'bg-(--am-ink-3) text-(--am-paper)'
const SMALL_BUTTON = 'h-[26px] shrink-0 rounded-[8px] px-3 text-[13px]'

/**
 * The app's Connectors page for Strada, opened from the sidebar: what's added (Connected or
 * Finish setup), what can be added, search and categories, and the custom MCP server row.
 */
export function MockConnectors({ onBack }: { onBack: () => void }): React.JSX.Element {
  const v = useMockConnectors()
  const searching = !!v.query.trim() || !!v.category
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div className="flex h-[42px] flex-none items-center border-b border-(--am-line) px-[10px]">
        <button
          type="button"
          className="inline-flex h-[30px] items-center gap-[6px] rounded-[8px] px-[10px] text-[13.5px] text-(--am-muted) hover:bg-(--am-ink-3) hover:text-(--am-paper)"
          onClick={onBack}
        >
          <ArrowLeft className="size-[14px]" /> Back to chat
        </button>
      </div>
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col overflow-y-auto bg-(--am-ink) px-7 pt-[30px] pb-5">
        <h1 className="text-[30px] leading-[1.2] font-normal tracking-[-0.03em]">Connectors</h1>
        <p className="mt-1 mb-[14px] max-w-[60ch] text-[14.5px] leading-[1.6] text-(--am-muted)">
          Give this project new powers: a database, payments, email, your issues. Add one and just ask for it in the
          chat.
        </p>
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="flex h-8 w-[220px] items-center gap-2 rounded-[8px] border border-(--am-line) bg-(--am-ink-2) px-[10px] focus-within:border-(--am-faint)">
            <MagnifyingGlass className="size-[14px] text-(--am-faint)" />
            <input
              aria-label="Search connectors"
              placeholder="Search connectors"
              className="min-w-0 flex-1 bg-transparent text-[13.5px] outline-none placeholder:text-(--am-faint)"
              value={v.query}
              onChange={(e) => v.setQuery(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-0.5" role="group" aria-label="Category">
            {[null, ...MOCK_CONNECTOR_CATEGORIES].map((c) => (
              <button
                key={c ?? 'all'}
                type="button"
                aria-pressed={v.category === c}
                className={`${PILL} ${v.category === c ? PILL_ON : ''}`}
                onClick={() => v.setCategory(c)}
              >
                {c ?? 'All'}
              </button>
            ))}
          </div>
        </div>

        {v.added.length > 0 && (
          <>
            <Label title="Added to Strada" count={v.added.length} />
            <div className="mb-[18px] flex-none overflow-hidden rounded-[12px] border border-(--am-line) bg-(--am-ink-2)">
              {v.added.map((c) => (
                <AddedRow key={c.id} c={c} state={v.stateOf(c)} onFinish={() => v.finish(c)} />
              ))}
            </div>
          </>
        )}
        {v.more.length > 0 && (
          <>
            <Label title="Add more" count={v.more.length} />
            <div className="grid flex-none grid-cols-2 gap-x-5 border-t border-(--am-line)">
              {v.more.map((c) => (
                <MoreCell key={c.id} c={c} onAdd={() => v.add(c)} />
              ))}
            </div>
          </>
        )}
        {searching && !v.added.length && !v.more.length && (
          <p className="text-[13.5px] text-(--am-muted)">No connectors found for “{v.query}”.</p>
        )}

        <div className="mt-auto pt-[14px]">
          <div className="flex items-center gap-3 rounded-[12px] border border-dashed border-(--am-line) px-3 py-[10px] text-left">
            <span className="grid size-8 flex-none place-items-center rounded-[8px] bg-(--am-ink-2)">
              <Plus className="size-4" />
            </span>
            <span className="min-w-0">
              <b className="block text-[14px] font-medium">Add custom MCP server</b>
              <small className="block text-[12.5px] text-(--am-faint)">
                Connect a remote MCP server. The AI can use its tools in this project.
              </small>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function Label({ title, count }: { title: string; count: number }): React.JSX.Element {
  return (
    <h6 className="mt-[6px] mb-2 flex gap-[6px] text-[12.5px] font-medium text-(--am-faint)">
      {title}
      <span>{count}</span>
    </h6>
  )
}

/** The connector's logo tile, 32px, like the app's. */
function Mark({ c }: { c: MockConnector }): React.JSX.Element {
  return (
    <span className="grid size-8 flex-none place-items-center overflow-hidden rounded-[8px] border border-(--am-line) bg-(--am-ink-3)">
      <img src={connectorLogo(c.id)} alt="" className="size-[18px]" />
    </span>
  )
}

/** A connector in the project: logo, name, category and line, its state, and Finish when it needs a key. */
function AddedRow({ c, state, onFinish }: { c: MockConnector; state: ConnectorState; onFinish: () => void }): React.JSX.Element {
  const ready = state === 'ready'
  return (
    <div className="flex items-center gap-[14px] border-t border-(--am-line) px-[14px] py-[10px] first:border-t-0 hover:bg-(--am-ink-3)">
      <Mark c={c} />
      <span className="min-w-0 flex-1">
        <b className="block text-[14.5px] font-medium">{c.name}</b>
        <small className="block truncate text-[13px] leading-[1.45] text-(--am-faint)">
          {c.category} · {c.tagline}
        </small>
      </span>
      <span className="inline-flex items-center gap-[7px] text-[13px] whitespace-nowrap text-(--am-muted)">
        <i
          className={`size-[7px] rounded-full ${
            ready
              ? 'bg-(--am-brand) shadow-[0_0_0_3px_color-mix(in_srgb,var(--am-brand)_22%,transparent)]'
              : 'bg-(--am-paper) shadow-[0_0_0_3px_color-mix(in_srgb,var(--am-paper)_20%,transparent)]'
          }`}
        />
        {ready ? 'Connected' : 'Finish setup'}
      </span>
      {ready ? (
        <CaretRight className="ml-1 size-3 text-(--am-faint)" />
      ) : (
        <button
          type="button"
          className={`${SMALL_BUTTON} bg-(--am-paper) font-medium text-(--am-ink) hover:bg-white/90`}
          onClick={onFinish}
        >
          Finish
        </button>
      )}
    </div>
  )
}

/** A connector not in the project yet: logo, name, a line, and Add. */
function MoreCell({ c, onAdd }: { c: MockConnector; onAdd: () => void }): React.JSX.Element {
  return (
    <div className="group/cell flex items-center gap-3 border-b border-(--am-line) px-1 py-2">
      <Mark c={c} />
      <span className="min-w-0 flex-1">
        <b className="block text-[14px] font-medium">{c.name}</b>
        <small className="block truncate text-[12.5px] leading-[1.45] text-(--am-faint)">{c.tagline}</small>
      </span>
      <button
        type="button"
        className={`${SMALL_BUTTON} border border-(--am-line-strong) group-hover/cell:border-transparent group-hover/cell:bg-(--am-paper) group-hover/cell:text-(--am-ink)`}
        aria-label={`Add ${c.name}`}
        onClick={onAdd}
      >
        Add
      </button>
    </div>
  )
}
