import { Icon } from '@renderer/components/ui/Icon'
import { useUpdateItem } from './hooks/useUpdateItem'

/** Forge's own update, when there is one: downloading, ready to restart, or (Linux .deb) to download. */
export function StatusUpdateItem(): React.JSX.Element | null {
  const { s, asked, install } = useUpdateItem()
  if (asked && s.state !== 'downloading' && s.state !== 'ready' && s.state !== 'manual')
    return (
      <span className="sb-item">
        {asked !== 'checking' ? (
          asked
        ) : s.state === 'current' ? (
          <>
            <Icon name="check" /> Forge {s.version} is up to date
          </>
        ) : s.state === 'store' ? (
          <>
            <Icon name="check" /> Forge {s.version} updates through the Microsoft Store
          </>
        ) : (
          <>
            <Icon name="sync" spin /> Checking for updates…
          </>
        )}
      </span>
    )
  if (s.state === 'downloading')
    return (
      <span className="sb-item" title={`Downloading Forge ${s.version}`}>
        <Icon name="sync" spin /> Updating… {s.percent}%
      </span>
    )
  if (s.state === 'ready')
    return (
      <button
        type="button"
        className="sb-item sb-btn sb-update"
        title={`Forge ${s.version} is ready. Restart to use it; it also installs when you quit.`}
        onClick={() => install()}
      >
        <Icon name="arrow-circle-up" /> Restart to update
      </button>
    )
  if (s.state === 'manual')
    return (
      <a
        className="sb-item sb-btn sb-update"
        href={s.url}
        target="_blank"
        rel="noreferrer"
        title={`Download Forge ${s.version}`}
      >
        <Icon name="arrow-circle-up" /> Forge {s.version} is out
      </a>
    )
  return null
}
