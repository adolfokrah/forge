import type { ConnectorInfo } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { AddedRow } from '@renderer/features/connectors/components/AddedRow'
import { MoreCell } from '@renderer/features/connectors/components/MoreCell'
import { SectionLabel } from '@renderer/features/connectors/components/SectionLabel'
import { NOOP } from '../../lib/demo-connectors'
import { TypedText } from '../app/TypedText'

/** The Connectors page's list, drawn with the page's own rows: what's added, then what to add. */
export function CxList({
  search,
  list,
  selectedId
}: {
  search: string
  list: ConnectorInfo[]
  selectedId: string
}): React.JSX.Element {
  const added = list.filter((c) => c.added)
  const more = list.filter((c) => !c.added)
  return (
    <div data-tour="cx-list" className="flex min-h-0 flex-col overflow-hidden px-6 pt-[26px] pb-5">
      <h1 className="text-[30px] leading-[1.2] font-normal tracking-[-0.03em] text-paper">
        Connectors
      </h1>
      <p className="mt-1 mb-[14px] text-[14.5px] leading-[1.6] text-text-muted">
        Give this project new powers. Add one and just ask for it in the chat.
      </p>
      <div
        data-tour="cx-search"
        className="mb-4 flex h-8 w-[220px] flex-none items-center gap-2 rounded-[8px] border border-line bg-ink-2 px-[10px] text-[13.5px] text-paper"
      >
        <Icon name="search" className="size-[14px] text-text-faint" />
        <TypedText
          className="min-w-0 flex-1"
          text={search}
          focused={search.length > 0}
          placeholder="Search connectors"
        />
      </div>
      {added.length > 0 && (
        <>
          <SectionLabel title="Added to Crumb & Co." count={added.length} />
          <div className="mb-[18px] flex-none overflow-hidden rounded-[12px] border border-line bg-ink-2">
            {added.map((c) => (
              <div
                key={c.id}
                data-tour={`row-${c.id}`}
                className="not-first:border-t not-first:border-line"
              >
                <AddedRow c={c} selected={c.id === selectedId} onOpen={NOOP} />
              </div>
            ))}
          </div>
        </>
      )}
      {more.length > 0 && (
        <>
          <SectionLabel title="Add more" count={more.length} />
          <div className="flex-none border-t border-line">
            {more.map((c) => (
              <div key={c.id} data-tour={`row-${c.id}`}>
                <MoreCell c={c} selected={c.id === selectedId} onOpen={NOOP} onAdd={NOOP} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
