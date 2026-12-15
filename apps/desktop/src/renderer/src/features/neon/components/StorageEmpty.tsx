import type { StorageStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { STORAGE_EMPTY } from '../lib/empty-text'
import { FolderArt } from './FolderArt'
import { NeonEmpty } from './NeonEmpty'

/** Storage before it can list files: why, and the button that moves it on. */
export function StorageEmpty({
  status,
  error,
  busy,
  setUp,
  rebind,
  rebinding
}: {
  status: Exclude<StorageStatus, { state: 'ready' }>
  error: string | null
  busy: string | null
  setUp: () => void
  rebind: () => void
  rebinding: boolean
}): React.JSX.Element {
  const [title, text] = STORAGE_EMPTY[status.state]
  return (
    <NeonEmpty art={<FolderArt />} title={title} text={text} error={error}>
      {status.state === 'moved' && (
        <Button size="sm" onClick={rebind} disabled={rebinding}>
          {rebinding && <Spinner className="size-[14px]" />}
          Use the new Neon project
        </Button>
      )}
      {status.state === 'not-set-up' && (
        <Button size="sm" onClick={setUp} disabled={!!busy}>
          {busy ? <Spinner className="size-[14px]" /> : <Icon name="add" className="size-[14px]" />}
          {busy ?? 'Set up file storage'}
        </Button>
      )}
    </NeonEmpty>
  )
}
