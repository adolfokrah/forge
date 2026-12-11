import type { ChangeBase, FileChange } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import type { OpenFile } from '../hooks/useOpenFiles'

/** The bar over the editor: the file's path, the read-only note and the change controls. */
export function Breadcrumbs({
  current,
  base,
  setBase,
  status,
  compareWith,
  showDiff,
  setShowDiff
}: {
  current: OpenFile
  base: ChangeBase
  setBase: (base: ChangeBase) => void
  status: FileChange['status'] | undefined
  compareWith: { text: string | null } | null
  showDiff: boolean
  setShowDiff: (update: (v: boolean) => boolean) => void
}): React.JSX.Element {
  return (
    <div className="breadcrumbs">
      {current.path.split('/').map((part, i, all) => (
        <span key={i} style={{ display: 'contents' }}>
          {part}
          {i < all.length - 1 && <Icon name="chevron-right" size={12} />}
        </span>
      ))}
      <span className="read-only">
        <Icon name="lock" size={12} /> Read only · ask in chat to change it
      </span>
      <label className="ch-base" title="What the change markers compare with">
        Changes since
        <select value={base} onChange={(e) => setBase(e.target.value as ChangeBase)}>
          <option value="reply">last AI reply</option>
          <option value="saved">last saved version</option>
        </select>
      </label>
      <button
        type="button"
        className={cn('ch-toggle', showDiff && 'on')}
        disabled={!status || !compareWith}
        title={status ? 'Compare this file side by side' : 'This file has no changes'}
        onClick={() => setShowDiff((v) => !v)}
      >
        <Icon name="diff" size={12} /> {showDiff ? 'Hide changes' : 'Show changes'}
      </button>
    </div>
  )
}
