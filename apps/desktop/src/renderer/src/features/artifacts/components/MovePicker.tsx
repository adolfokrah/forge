import type { Artifacts } from '@shared/models'
import { SYSTEM_PAGES } from '../lib/constants'

/** Move to…: the person's other pages, and a new one. Notes go with the frames. */
export function MovePicker({
  pages,
  page,
  onMove,
  onNew
}: {
  pages: Artifacts['pages']
  page: string
  onMove: (to: string) => Promise<void>
  /** Makes a new page and returns its id. */
  onNew: () => Promise<string | null>
}): React.JSX.Element {
  const to = pages.filter((p) => p.id !== page && !SYSTEM_PAGES.includes(p.id))
  return (
    <select
      className="input art-move-page"
      value=""
      title="Move to page (or ⌘X, then ⌘V on the page)"
      aria-label="Move to page"
      onChange={async (e) => {
        const v = e.target.value
        if (!v) return
        const id = v === '+' ? await onNew() : v
        if (id) await onMove(id)
      }}
    >
      <option value="">Move to…</option>
      {to.map((p) => (
        <option key={p.id} value={p.id}>
          {p.name}
        </option>
      ))}
      <option value="+">New page</option>
    </select>
  )
}
