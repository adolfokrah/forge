import type { Version } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import { ScrollArea } from '@renderer/components/ui/scroll-area'
import { Spinner } from '@renderer/components/ui/spinner'
import { useSaveVersion } from '../hooks/useSaveVersion'
import { VersionRow } from './VersionRow'

/**
 * The versions column (frames split-history: .vl): a header saying how versions are
 * saved (or "Save a version" when it isn't automatic), then the timeline.
 */
export function VersionList({
  projectId,
  versions,
  selected,
  onSelect
}: {
  projectId: string
  versions: Version[] | null
  selected: string | null
  onSelect: (hash: string) => void
}): React.JSX.Element {
  const { saveVersions, saveNow } = useSaveVersion(projectId)
  const list = versions ?? []
  return (
    <ScrollArea className="min-h-0 border-r border-line bg-ink-2 [&_[data-slot=scroll-area-viewport]>div]:block!">
      <div className="px-2 py-3">
        <div className="mb-1 border-b border-line px-2 pb-3">
          <div className="text-[12px] font-medium text-paper">Versions</div>
          {saveVersions ? (
            <div className="mt-[2px] text-[11px] text-text-faint">
              Saved by itself after each change
            </div>
          ) : (
            <Button
              variant="outline"
              size="xs"
              className="mt-2 h-6 text-[11.5px] font-normal"
              disabled={saveNow.isPending}
              title="Save what's changed as a new version"
              onClick={() => saveNow.mutate()}
            >
              {saveNow.isPending ? <Spinner className="size-3" /> : <Icon name="save" />}
              Save a version
            </Button>
          )}
          {saveNow.data === false && (
            <div className="mt-1 text-[11px] text-text-faint">
              Nothing has changed since the last version.
            </div>
          )}
          {saveNow.error && (
            <div className="mt-1 text-[11px] text-destructive">{saveNow.error.message}</div>
          )}
        </div>
        {list.map((v, i) => (
          <VersionRow
            key={v.hash}
            version={v}
            picked={v.hash === selected}
            last={i === list.length - 1}
            onSelect={() => onSelect(v.hash)}
          />
        ))}
      </div>
    </ScrollArea>
  )
}
