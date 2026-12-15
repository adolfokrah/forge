import type { FileChange, FileNode } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { fileIcon, treeIndent } from '../lib/files'

/**
 * The file tree's files and folders, one level per call (frames split-code: .tr): no
 * chevrons, a folder opens on click, a brand dot on files (and folders) with changes.
 */
export function Tree({
  nodes,
  depth,
  expanded,
  toggle,
  active,
  onOpen,
  changes
}: {
  nodes: FileNode[]
  depth: number
  expanded: Set<string>
  toggle: (path: string) => void
  active: string | null
  onOpen: (path: string) => void
  /** Changed files by path, for their dots. */
  changes: Map<string, FileChange['status']>
}): React.JSX.Element {
  return (
    <>
      {nodes.map((n) => {
        const isOpen = expanded.has(n.path)
        const changed =
          n.kind === 'file'
            ? changes.has(n.path)
            : [...changes.keys()].some((p) => p.startsWith(`${n.path}/`))
        return (
          <div key={n.path}>
            <button
              type="button"
              title={n.path}
              aria-expanded={n.kind === 'dir' ? isOpen : undefined}
              data-on={active === n.path}
              className="flex w-full items-center gap-[7px] rounded-[6px] py-1 pr-2 text-left leading-5 whitespace-nowrap text-text-muted hover:bg-ink-3/60 hover:text-paper data-[on=true]:bg-ink-3 data-[on=true]:text-paper"
              style={{ paddingLeft: treeIndent(depth) }}
              onClick={() => (n.kind === 'dir' ? toggle(n.path) : onOpen(n.path))}
            >
              <Icon
                name={n.kind === 'dir' ? (isOpen ? 'folder-opened' : 'folder') : fileIcon(n.name)}
                className="size-[13px] flex-none text-text-faint"
              />
              <span className="min-w-0 truncate">{n.name}</span>
              {changed && (
                <span
                  className={cn('ml-auto size-[6px] flex-none rounded-full bg-brand')}
                  title={n.kind === 'dir' ? 'Has changes' : 'Changed'}
                />
              )}
            </button>
            {n.kind === 'dir' && isOpen && n.children && (
              <Tree
                nodes={n.children}
                depth={depth + 1}
                expanded={expanded}
                toggle={toggle}
                active={active}
                onOpen={onOpen}
                changes={changes}
              />
            )}
          </div>
        )
      })}
    </>
  )
}
