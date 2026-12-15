import { gitDotClass, gitLetter, gitTextClass } from '@renderer/lib/git-status'
import type { FileChange, FileNode } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { fileIcon, treeIndent } from '../lib/files'
import { Item } from '@renderer/components/ui/item'

/**
 * The file tree's files and folders, one level per call (frames split-code: .tr): no
 * chevrons, a folder opens on click. Like VS Code: a changed file's name in git's colour with
 * its letter (A, M, D), and a dot on folders holding changes.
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
        const fileStatus = n.kind === 'file' ? changes.get(n.path) : undefined
        const dirChanged =
          n.kind === 'dir' && [...changes.keys()].some((p) => p.startsWith(`${n.path}/`))
        return (
          <div key={n.path}>
            <Item
              asChild
              title={n.path}
              aria-expanded={n.kind === 'dir' ? isOpen : undefined}
              data-on={active === n.path}
              className="w-full flex-nowrap gap-[7px] rounded-[6px] border-0 p-0 py-1 pr-2 text-left text-[13.5px] leading-5 whitespace-nowrap text-text-muted hover:bg-ink-3/60 hover:text-paper data-[on=true]:bg-ink-3 data-[on=true]:text-paper"
              style={{ paddingLeft: treeIndent(depth) }}
              onClick={() => (n.kind === 'dir' ? toggle(n.path) : onOpen(n.path))}
            >
              <button type="button">
                <Icon
                  name={n.kind === 'dir' ? (isOpen ? 'folder-opened' : 'folder') : fileIcon(n.name)}
                  className="size-[13px] flex-none text-text-faint"
                />
                <span className={cn('min-w-0 truncate', fileStatus && gitTextClass(fileStatus))}>
                  {n.name}
                </span>
                {fileStatus && (
                  <span
                    className={cn(
                      'ml-auto flex-none font-mono text-[12px] font-semibold',
                      gitTextClass(fileStatus)
                    )}
                    title={
                      fileStatus === 'added'
                        ? 'Added'
                        : fileStatus === 'deleted'
                          ? 'Deleted'
                          : 'Modified'
                    }
                  >
                    {gitLetter(fileStatus)}
                  </span>
                )}
                {dirChanged && (
                  <span
                    className={cn(
                      'ml-auto size-[6px] flex-none rounded-full',
                      gitDotClass('modified')
                    )}
                    title="Has changes"
                  />
                )}
              </button>
            </Item>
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
