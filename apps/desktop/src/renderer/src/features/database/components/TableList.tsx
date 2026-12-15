import type { DbTable } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { SIDE, SIDE_LABEL, SIDE_NOTE, SIDE_ROW } from '../lib/classes'

/** The Database view's left column: the tables with their row counts, and why it's read-only. */
export function TableList({
  tables,
  picked,
  error,
  onPick
}: {
  tables: DbTable[] | undefined
  picked: DbTable | null
  error: string | null
  onPick: (t: DbTable) => void
}): React.JSX.Element {
  return (
    <div className={SIDE}>
      <div className={SIDE_LABEL}>Tables</div>
      <div className="flex min-h-0 flex-col gap-[2px] overflow-y-auto">
        {!tables && !error && (
          <div className="flex items-center gap-2 px-2 py-[6px] text-[12px] text-text-faint">
            <Spinner className="size-[13px]" /> Loading…
          </div>
        )}
        {tables?.length === 0 && (
          <p className="px-2 py-[6px] text-[12px] text-text-faint">
            The database is set up but has no tables yet.
          </p>
        )}
        {tables?.map((t) => (
          <Button
            key={`${t.schema}.${t.name}`}
            variant="ghost"
            data-on={picked?.name === t.name && picked.schema === t.schema}
            className={SIDE_ROW}
            onClick={() => onPick(t)}
          >
            <Icon name={t.schema === 'neon_auth' ? 'account' : 'database'} />
            <span className="min-w-0 flex-1 truncate text-left">{t.label}</span>
            <em className="font-sans text-[11px] text-text-faint not-italic">{t.rows}</em>
          </Button>
        ))}
      </div>
      <div className={SIDE_NOTE}>
        Read-only here. Changes go through the chat, so nothing breaks by accident.
      </div>
    </div>
  )
}
