import type { StorageStatus } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { FolderArt } from './FolderArt'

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
  const say: Record<Exclude<StorageStatus['state'], 'ready'>, [string, string]> = {
    off: ['No file storage', 'Add Neon in Connectors to keep photos and files.'],
    'no-account': [
      'Connect Neon first',
      'Add your Neon API key in Connectors, then come back here.'
    ],
    'no-database': [
      'No database yet',
      'File storage lives next to the site’s database. Ask Forge for something that saves data first, or ask it to add photo uploads.'
    ],
    unavailable: [
      'File storage isn’t available here yet',
      'Neon offers file storage in US East, Frankfurt and Singapore. This site’s Neon project is in another region, so it can’t keep files in Neon yet.'
    ],
    moved: [
      'Your database moved to another Neon project',
      'This site’s DATABASE_URL now points at a different Neon project or branch than the one Forge set up. Forge won’t touch that project until you say so.'
    ],
    'not-set-up': [
      'Keep photos and files in Neon',
      'Forge creates two places for files in your Neon project: one only your site can read, and one for files everyone can see, like product photos.'
    ]
  }
  const [title, text] = say[status.state]
  return (
    <div className="preview-empty">
      <div className="db-empty">
        <FolderArt />
        <h3>{title}</h3>
        <p className="muted">{text}</p>
        {error && <div className="msg-error">{error}</div>}
        {status.state === 'moved' && (
          <Button onClick={rebind} disabled={rebinding}>
            {rebinding ? <Icon name="loading" spin size={14} /> : null}
            Use the new Neon project
          </Button>
        )}
        {status.state === 'not-set-up' && (
          <Button onClick={setUp} disabled={!!busy}>
            {busy ? <Icon name="loading" spin size={14} /> : <Icon name="add" size={14} />}
            {busy ?? 'Set up file storage'}
          </Button>
        )}
      </div>
    </div>
  )
}
