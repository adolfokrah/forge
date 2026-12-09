import '@renderer/lib/monaco'
import { useCallback, useEffect, useRef, useState } from 'react'
import Editor from '@monaco-editor/react'
import type { FileNode } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useResolvedTheme } from '@renderer/lib/theme'
import { IconButton } from '@renderer/components/ui/Button'
import { languageFor } from '@renderer/lib/monaco'
import { cn } from '@renderer/lib/cn'

// Read-only on purpose: people look at the code here, and changes go through chat,
// so a stray keystroke can never break the site.
interface OpenFile {
  path: string
  value: string
  error: string | null
}

function fileIcon(name: string): { icon: string; cls: string } {
  if (/\.(t|j)sx?$/.test(name)) return { icon: 'file-code', cls: 'fi-tsx' }
  if (name.endsWith('.json')) return { icon: 'json', cls: 'fi-json' }
  if (name.endsWith('.css')) return { icon: 'file', cls: 'fi-css' }
  if (name.endsWith('.html')) return { icon: 'file', cls: 'fi-html' }
  if (/\.(png|jpe?g|gif|svg|webp|ico)$/.test(name)) return { icon: 'file-media', cls: '' }
  return { icon: 'file', cls: '' }
}

function Tree({
  nodes,
  depth,
  expanded,
  toggle,
  active,
  onOpen
}: {
  nodes: FileNode[]
  depth: number
  expanded: Set<string>
  toggle: (path: string) => void
  active: string | null
  onOpen: (path: string) => void
}): React.JSX.Element {
  return (
    <>
      {nodes.map((n) => {
        const isOpen = expanded.has(n.path)
        const fi = fileIcon(n.name)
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
              <span className="tree-name">{n.name}</span>
            </div>
            {n.kind === 'dir' && isOpen && n.children && (
              <Tree
                nodes={n.children}
                depth={depth + 1}
                expanded={expanded}
                toggle={toggle}
                active={active}
                onOpen={onOpen}
              />
            )}
          </div>
        )
      })}
    </>
  )
}

export function CodeView({ projectId }: { projectId: string }): React.JSX.Element {
  const [tree, setTree] = useState<FileNode[]>([])
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['src', 'src/components']))
  const [files, setFiles] = useState<OpenFile[]>([])
  const [active, setActive] = useState<string | null>(null)
  // Latest open files for async callbacks; synced after each render.
  const filesRef = useRef(files)
  useEffect(() => {
    filesRef.current = files
  }, [files])

  const loadTree = useCallback(async () => {
    const res = await window.forge.files.tree(projectId)
    if (res.success) setTree(res.data)
  }, [projectId])

  const open = useCallback(
    async (path: string) => {
      setActive(path)
      if (filesRef.current.some((f) => f.path === path)) return
      const res = await window.forge.files.read(projectId, path)
      const text = res.success ? res.data : ''
      setFiles((fs) => [
        ...fs,
        { path, value: text, error: res.success ? null : res.error.message }
      ])
    },
    [projectId]
  )

  const close = (path: string): void => {
    const remaining = files.filter((f) => f.path !== path)
    setFiles(remaining)
    if (active === path) setActive(remaining[remaining.length - 1]?.path ?? null)
  }

  // First load: the tree, plus the main page so the editor is never empty.
  // Deferred a tick so no state is set during the effect itself.
  useEffect(() => {
    const t = setTimeout(() => void loadTree().then(() => open('src/App.tsx')), 0)
    return () => clearTimeout(t)
  }, [loadTree, open])

  // Files changed on disk (usually the agent): refresh the tree and open files.
  useEffect(
    () =>
      window.forge.files.onChanged(async (e) => {
        if (e.projectId !== projectId) return
        void loadTree()
        for (const f of filesRef.current) {
          const res = await window.forge.files.read(projectId, f.path)
          if (res.success && res.data !== f.value)
            setFiles((fs) => fs.map((x) => (x.path === f.path ? { ...x, value: res.data } : x)))
        }
      }),
    [projectId, loadTree]
  )

  const current = files.find((f) => f.path === active) ?? null
  const theme = useResolvedTheme() === 'light' ? 'forge-light' : 'forge-dark'

  return (
    <div className="tab-view active">
      <div className="code-split">
        <div className="explorer">
          <div className="pane-head">
            <span className="section-label title">Files</span>
            <IconButton title="Refresh" onClick={() => void loadTree()}>
              <Icon name="refresh" size={14} />
            </IconButton>
          </div>
          <div className="tree">
            <Tree
              nodes={tree}
              depth={0}
              expanded={expanded}
              toggle={(p) =>
                setExpanded((s) => {
                  const n = new Set(s)
                  if (n.has(p)) n.delete(p)
                  else n.add(p)
                  return n
                })
              }
              active={active}
              onOpen={(p) => void open(p)}
            />
          </div>
        </div>

        <div className="editor">
          <div className="tabs" style={{ height: 30 }}>
            {files.map((f) => {
              const fi = fileIcon(f.path)
              return (
                <div
                  key={f.path}
                  className={cn('tab', f.path === active && 'active')}
                  onClick={() => setActive(f.path)}
                  title={f.path}
                >
                  <Icon name={fi.icon} className={fi.cls} />
                  {f.path.split('/').pop()}
                  <button
                    type="button"
                    className="tab-close"
                    title="Close"
                    onClick={(e) => {
                      e.stopPropagation()
                      close(f.path)
                    }}
                  >
                    <Icon name="close" size={12} />
                  </button>
                </div>
              )
            })}
            <div className="fill" />
          </div>
          {current && (
            <div className="breadcrumbs">
              {current.path.split('/').map((part, i, all) => (
                <span key={i} style={{ display: 'contents' }}>
                  {part}
                  {i < all.length - 1 && <Icon name="chevron-right" size={12} />}
                </span>
              ))}
              <span className="read-only">
                <Icon name="lock" size={12} /> Read only · ask in chat to change it
              </span>
            </div>
          )}
          <div className="code-host">
            {current?.error ? (
              <div className="preview-empty">
                <div>
                  <Icon name="info" size={20} />
                  {current.error}
                </div>
              </div>
            ) : current ? (
              <Editor
                key={current.path}
                path={current.path}
                language={languageFor(current.path)}
                value={current.value}
                theme={theme}
                options={{
                  readOnly: true,
                  domReadOnly: true,
                  readOnlyMessage: { value: 'Read only. Ask in chat to change the code.' },
                  fontSize: 13,
                  fontFamily: 'SF Mono, Menlo, Monaco, Consolas, monospace',
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  renderLineHighlight: 'line',
                  padding: { top: 6 }
                }}
              />
            ) : (
              <div className="preview-empty">
                <div>Pick a file on the left to see its code.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
