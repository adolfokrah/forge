import type { DbTable } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { IconButton } from '@renderer/components/ui/WorkbenchButton'
import { cn } from '@renderer/lib/cn'

/** The Database tab's left column: the tables with their row counts. */
export function TableList({
  tables,
  picked,
  error,
  refresh,
  onPick
}: {
  tables: DbTable[] | undefined
  picked: DbTable | null
  error: string | null
  refresh: () => void
  onPick: (t: DbTable) => void
}): React.JSX.Element {
  return (
    <div className="cx-side db-side">
      <div className="pane-head">
        <span className="section-label title">Tables</span>
        <IconButton title="Refresh" onClick={refresh}>
          <Icon name="refresh" />
        </IconButton>
      </div>
      <div className="cx-side-scroll">
        {!tables && !error && (
          <div className="thinking" style={{ padding: 12 }}>
            <Icon name="loading" spin /> Loading…
          </div>
        )}
        {tables?.length === 0 && (
          <p className="muted" style={{ padding: 12, fontSize: 12 }}>
            The database is set up but has no tables yet.
          </p>
        )}
        {tables?.map((t) => (
          <div
            key={`${t.schema}.${t.name}`}
            className={cn(
              'db-table',
              picked?.name === t.name && picked.schema === t.schema && 'selected'
            )}
            onClick={() => onPick(t)}
          >
            <Icon name={t.schema === 'neon_auth' ? 'account' : 'table'} />
            <span className="db-name">{t.label}</span>
            <span className="badge">{t.rows}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
