import type { Version } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { Spinner } from '@renderer/components/ui/spinner'
import { useVersionPreview } from '../hooks/useVersionPreview'

/** An old version running on its own preview server, shown in place of the History tab. */
export function VersionPreview({
  projectId,
  version,
  onClose,
  onRestore
}: {
  projectId: string
  version: Version
  onClose: () => void
  onRestore: () => void
}): React.JSX.Element {
  const { url, error } = useVersionPreview(projectId, version.hash)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-11 flex-none items-center gap-2 border-b border-line bg-ink-2 px-3 text-[12.5px]">
        <Icon name="eye" className="size-[14px] text-text-faint" />
        <span className="min-w-0 truncate text-text-muted">
          Previewing <b className="font-medium text-paper">{version.title}</b>
        </span>
        <span className="flex-1" />
        <span className="text-[11.5px] whitespace-nowrap text-text-faint">
          Your project is not changed
        </span>
        {!version.current && (
          <Button variant="outline" size="sm" onClick={onRestore}>
            Go back to this version
          </Button>
        )}
        <Button size="sm" onClick={onClose}>
          Close preview
        </Button>
      </div>
      {url ? (
        <iframe
          className="min-h-0 w-full flex-1 border-0 bg-paper"
          src={url}
          title={version.title}
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center text-[12.5px] text-text-muted">
          {error ? (
            <>
              <Icon name="warning" className="size-5 text-text-faint" />
              {error}
            </>
          ) : (
            <>
              <Spinner className="size-5" />
              Starting this version…
            </>
          )}
        </div>
      )}
    </div>
  )
}
