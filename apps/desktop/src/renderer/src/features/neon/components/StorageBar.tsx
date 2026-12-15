import type { StorageBucket } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useStorageBar } from '../hooks/useStorageBar'

/** The bar over a bucket's files: its name, who can see them, search and Upload. */
export function StorageBar({
  current,
  search,
  setSearch,
  setQuery,
  busy,
  upload
}: {
  current: StorageBucket
  search: string
  setSearch: (text: string) => void
  setQuery: (text: string) => void
  busy: string | null
  upload: (list: FileList | File[]) => void
}): React.JSX.Element {
  const { picker } = useStorageBar()
  return (
    <div className="db-bar">
      <b>{current.name}</b>
      <span className="muted">
        {current.public
          ? 'Anyone with a link can see these files'
          : 'Only your site can read these'}
      </span>
      <form
        className="cx-search db-search"
        onSubmit={(e) => {
          e.preventDefault()
          setQuery(search)
        }}
      >
        <Icon name="search" />
        <input
          placeholder="Search by name"
          aria-label="Search storage"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>
      <Button style={{ height: 24 }} disabled={!!busy} onClick={() => picker.current?.click()}>
        {busy ? <Icon name="loading" spin size={14} /> : <Icon name="cloud-upload" size={14} />}
        {busy ?? 'Upload'}
      </Button>
      <input
        ref={picker}
        type="file"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) upload(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}
