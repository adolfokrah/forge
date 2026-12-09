import { useRef, useState } from 'react'
import type { DbRows } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'

type Column = DbRows['columns'][number]

const MIN = 60
const MAX = 800

/** A sensible starting width from the column's type and name. */
function defaultWidth(c: Column): number {
  if (/bool/.test(c.type)) return 90
  if (/timestamp|date|time/.test(c.type)) return 190
  if (/int|numeric|real|double|decimal|money/.test(c.type)) return 110
  if (c.type === 'uuid' || c.name === 'id') return 150
  if (/json/.test(c.type)) return 240
  if (/email|url|image|title|name/i.test(c.name)) return 200
  return 170
}

const widthsKey = (table: string): string => `forge.db.cols:${table}`

function loadWidths(table: string): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(widthsKey(table)) ?? '{}') as Record<string, number>
  } catch {
    return {}
  }
}

/** Readable values: booleans as chips, dates in the person's own format, empty as a dash. */
function Cell({ value, column }: { value: string | null; column: Column }): React.JSX.Element {
  if (value === null) return <span className="db-null">—</span>
  if (column.masked) return <span className="db-masked">••••••</span>
  if (/bool/.test(column.type))
    return (
      <span className={cn('db-bool', value === 'true' ? 'yes' : 'no')}>
        {value === 'true' ? 'Yes' : 'No'}
      </span>
    )
  if (/timestamp|date/.test(column.type)) {
    const d = new Date(value)
    if (!Number.isNaN(d.getTime()))
      return (
        <span>
          {d.toLocaleString(undefined, {
            dateStyle: 'medium',
            ...(/timestamp/.test(column.type) ? { timeStyle: 'short' } : {})
          })}
        </span>
      )
  }
  if (/int|numeric|real|double|decimal/.test(column.type))
    return <span className="db-num">{value}</span>
  return <span>{value}</span>
}

/** The table on the right of the Database tab: full width, columns resizable by dragging. */
export function DataGrid({ table, data }: { table: string; data: DbRows }): React.JSX.Element {
  const [widths, setWidths] = useState<Record<string, number>>(() => loadWidths(table))
  const drag = useRef<{ name: string; startX: number; startW: number } | null>(null)
  const widthOf = (c: Column): number => widths[c.name] ?? defaultWidth(c)

  const startResize = (e: React.PointerEvent, c: Column): void => {
    e.preventDefault()
    e.stopPropagation()
    drag.current = { name: c.name, startX: e.clientX, startW: widthOf(c) }
    const move = (ev: PointerEvent): void => {
      const d = drag.current
      if (!d) return
      const w = Math.min(MAX, Math.max(MIN, d.startW + ev.clientX - d.startX))
      setWidths((all) => ({ ...all, [d.name]: w }))
    }
    const up = (): void => {
      drag.current = null
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      document.body.classList.remove('db-resizing')
      setWidths((all) => {
        try {
          localStorage.setItem(widthsKey(table), JSON.stringify(all))
        } catch {
          // Remembering widths is a convenience only.
        }
        return all
      })
    }
    document.body.classList.add('db-resizing')
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  // Double-clicking a column edge puts it back to its starting width.
  const reset = (c: Column): void =>
    setWidths((all) => {
      const next = { ...all }
      delete next[c.name]
      try {
        localStorage.setItem(widthsKey(table), JSON.stringify(next))
      } catch {
        // Remembering widths is a convenience only.
      }
      return next
    })

  const total = data.columns.reduce((n, c) => n + widthOf(c), 0)

  return (
    <table className="db-grid" style={{ minWidth: total }}>
      <colgroup>
        {data.columns.map((c) => (
          <col key={c.name} style={{ width: widthOf(c) }} />
        ))}
        {/* Takes up the rest, so the table always spans the full width. */}
        <col />
      </colgroup>
      <thead>
        <tr>
          {data.columns.map((c) => (
            <th key={c.name} title={`${c.name} (${c.type})`}>
              <span className="db-col-name">{c.name}</span>
              <span className="db-col-type">
                {c.type.replace('timestamp with time zone', 'timestamp')}
              </span>
              {c.masked && <Icon name="lock" size={11} />}
              <span
                className="db-resize"
                role="separator"
                aria-label={`Resize ${c.name}`}
                onPointerDown={(e) => startResize(e, c)}
                onDoubleClick={() => reset(c)}
              />
            </th>
          ))}
          <th className="db-fill" aria-hidden />
        </tr>
      </thead>
      <tbody>
        {data.rows.map((r, i) => (
          <tr key={i}>
            {data.columns.map((c) => (
              <td key={c.name} title={c.masked ? undefined : (r[c.name] ?? '')}>
                <Cell value={r[c.name]} column={c} />
              </td>
            ))}
            <td className="db-fill" />
          </tr>
        ))}
      </tbody>
    </table>
  )
}
