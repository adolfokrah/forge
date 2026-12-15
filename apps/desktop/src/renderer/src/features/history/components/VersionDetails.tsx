import type { Version } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Alert, AlertDescription } from '@renderer/components/ui/alert'
import { Button } from '@renderer/components/ui/button'
import { ScrollArea } from '@renderer/components/ui/scroll-area'
import { Spinner } from '@renderer/components/ui/spinner'
import { useVersionFiles } from '../hooks/useVersionFiles'
import { versionDate } from '../lib/versions'
import { FileChange } from './FileChange'
import { VersionPreviewCard } from './VersionPreviewCard'

/**
 * The picked version (frames split-history: .vd): its title and when, a way to preview
 * it, the files it changed, and going back to it.
 */
export function VersionDetails({
  projectId,
  version,
  confirming,
  busy,
  error,
  onPreview,
  onConfirm,
  onRestore
}: {
  projectId: string
  version: Version
  confirming: boolean
  busy: boolean
  error: string | null
  onPreview: () => void
  /** Opens or closes the "Go back to this version?" question. */
  onConfirm: (confirming: boolean) => void
  onRestore: () => void
}): React.JSX.Element {
  const files = useVersionFiles(projectId, version.hash)
  return (
    <div className="flex min-h-0 min-w-0 flex-col px-[18px] py-4">
      <ScrollArea className="min-h-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!">
        <b className="block text-[15px] font-medium text-paper">{version.title}</b>
        <small className="mt-[2px] block text-[12.5px] text-text-faint">
          {versionDate(version.date)}
          {version.current && ' · the version you have now'}
        </small>
        {version.summary && (
          <p className="mt-2 text-[13.5px] leading-[1.55] text-text-muted">{version.summary}</p>
        )}
        {!version.current && <VersionPreviewCard onPreview={onPreview} />}
        <div className="mt-3 mb-[6px] text-[12.5px] font-medium text-text-faint">What changed</div>
        {files === null ? (
          <div className="flex items-center gap-2 text-[13px] text-text-muted">
            <Spinner className="size-3.5" /> Loading…
          </div>
        ) : files.length ? (
          files.map((f, i) => (
            <FileChange
              key={f.path}
              projectId={projectId}
              hash={version.hash}
              file={f}
              startOpen={i === 0}
            />
          ))
        ) : (
          <p className="text-[13px] text-text-faint">No files changed in this version.</p>
        )}
      </ScrollArea>
      {error && (
        <Alert variant="destructive" className="mt-3">
          <Icon name="error" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {!version.current && (
        <div className="mt-3 border-t border-line pt-3">
          <div className="flex flex-wrap justify-end gap-2">
            {confirming && (
              <Button variant="outline" size="sm" onClick={() => onConfirm(false)}>
                Cancel
              </Button>
            )}
            <Button
              size="sm"
              disabled={busy}
              onClick={() => (confirming ? onRestore() : onConfirm(true))}
            >
              {busy && <Spinner className="size-3.5" />}
              {confirming ? 'Yes, go back' : 'Go back to this version'}
            </Button>
          </div>
          <small className="mt-[6px] block text-right text-[12px] text-text-faint">
            {confirming
              ? 'Go back to this version? Your current version stays in History.'
              : 'Your current version stays in History.'}
          </small>
        </div>
      )}
    </div>
  )
}
