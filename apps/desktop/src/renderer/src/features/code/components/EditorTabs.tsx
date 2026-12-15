import { cn } from '@renderer/lib/cn'
import { gitLetter, gitTextClass } from '@renderer/lib/git-status'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/button'
import type { FileChange } from '@shared/models'
import type { OpenFile } from '../hooks/useOpenFiles'
import { FileIcon } from './FileIcon'

/**
 * The bar over the editor (frames split-code: .eh): the open files as tabs, changed ones in git's
 * colour with their letter (A, M, D), a close × on hover, and the open file's change hint at the right.
 */
export function EditorTabs({
  files,
  active,
  setActive,
  close,
  changes,
  hint
}: {
  files: OpenFile[]
  active: string | null
  setActive: (path: string) => void
  close: (path: string) => void
  changes: Map<string, FileChange['status']>
  hint: string | null
}): React.JSX.Element {
  return (
    <div className="flex h-9 flex-none items-center gap-[2px] border-b border-line px-[6px] text-[13px]">
      <div
        role="tablist"
        aria-label="Open files"
        className="flex min-w-0 items-center gap-[2px] overflow-hidden"
      >
        {files.map((f) => (
          <div
            key={f.path}
            role="tab"
            aria-selected={f.path === active}
            data-on={f.path === active}
            title={f.path}
            className="group/et flex min-w-0 cursor-default items-center gap-2 rounded-[6px] py-[5px] pr-[6px] pl-[10px] text-text-faint hover:text-paper data-[on=true]:bg-ink-3 data-[on=true]:text-paper"
            onClick={() => setActive(f.path)}
          >
            <FileIcon name={f.path.split('/').pop() ?? f.path} kind="file" />
            <span
              className={cn('truncate', changes.has(f.path) && gitTextClass(changes.get(f.path)!))}
            >
              {f.path.split('/').pop()}
            </span>
            {changes.has(f.path) && (
              <span
                className={cn(
                  'flex-none font-mono text-[12px] font-semibold',
                  gitTextClass(changes.get(f.path)!)
                )}
              >
                {gitLetter(changes.get(f.path)!)}
              </span>
            )}
            <Button
              variant="ghost"
              size="icon-xs"
              title="Close"
              aria-label={`Close ${f.path.split('/').pop()}`}
              className="size-4 rounded-[4px] text-text-faint opacity-0 group-hover/et:opacity-100 [&_svg:not([class*=size-])]:size-3"
              onClick={(e) => {
                e.stopPropagation()
                close(f.path)
              }}
            >
              <Icon name="close" />
            </Button>
          </div>
        ))}
      </div>
      <span className="flex-1" />
      {hint && <span className="truncate pr-[6px] text-[12.5px] text-text-faint">{hint}</span>}
    </div>
  )
}
