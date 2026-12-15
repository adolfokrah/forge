import type { StorageBucket } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { SearchField } from '@renderer/features/database/components/SearchField'
import { BAR, QUIET } from '@renderer/features/database/lib/classes'
import { cn } from '@renderer/lib/cn'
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
    <div className={BAR}>
      <b className="font-mono font-medium">{current.name}</b>
      <span className={cn(QUIET, 'min-w-0 truncate')}>
        {current.public
          ? 'Public: anyone with a link can see these'
          : 'Private: only your site can read these'}
      </span>
      <span className="flex-1" />
      <SearchField
        value={search}
        onChange={setSearch}
        onSubmit={() => setQuery(search)}
        placeholder="Search by name"
        label="Search storage"
        className="w-[130px]"
      />
      <Button
        className="h-7 flex-none gap-[6px] rounded-[7px] px-[11px] text-[12px] font-medium has-[>svg]:px-[11px] [&_svg:not([class*='size-'])]:size-[13px]"
        disabled={!!busy}
        onClick={() => picker.current?.click()}
      >
        {busy ? <Spinner /> : <Icon name="upload" />}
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
