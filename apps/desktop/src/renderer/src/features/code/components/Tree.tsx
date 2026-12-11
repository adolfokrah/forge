import type { FileChange, FileNode } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { cn } from '@renderer/lib/cn'
import { BADGE, fileIcon } from '../lib/files'

/** The explorer's files and folders, one level per call, with A/M badges for changes. */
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
  /** Changed files by path, for A/M badges like VS Code's explorer. */
  changes: Map<string, FileChange['status']>
}): React.JSX.Element {
  return (
    <>
      {nodes.map((n) => {
        const isOpen = expanded.has(n.path)
        const fi = fileIcon(n.name)
        const change = n.kind === 'file' ? changes.get(n.path) : undefined
        const inside =
          n.kind === 'dir' && [...changes.keys()].some((p) => p.startsWith(`${n.path}/`))
        return (
          <div key={n.path}>
            <div
              className={cn('row', active === n.path && 'selected')}
              style={{ ['--d' as string]: depth }}
              onClick={() => (n.kind === 'dir' ? toggle(n.path) : onOpen(n.path))}
              title={n.path}
            >
              {n.kind === 'dir' ? (
                <>
                  <Icon
                    name={isOpen ? 'chevron-down' : 'chevron-right'}
                    className="chev"
                    size={14}
                  />
                  <Icon
                    name={isOpen ? 'folder-opened' : 'folder'}
                    className="fi-folder"
                    size={14}
                  />
                </>
              ) : (
                <>
                  <span style={{ width: 14 }} />
                  <Icon name={fi.icon} className={fi.cls} size={14} />
                </>
              )}
              <span className={cn('tree-name', change && `ch-${change}`, inside && 'ch-inside')}>
                {n.name}
              </span>
              {change && (
                <span className={cn('ch-badge', `ch-${change}`)} title={BADGE[change].title}>
                  {BADGE[change].letter}
                </span>
              )}
              {inside && <span className="ch-dot" title="Has changes" />}
            </div>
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
