import '@renderer/lib/monaco'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query'
import Editor, { DiffEditor, type OnMount } from '@monaco-editor/react'
import type { ChangeBase, FileChange, FileNode, ProjectChanges } from '@shared/models'
import { Icon } from '@renderer/components/ui/Icon'
import { useResolvedTheme } from '@renderer/lib/theme'
import { IconButton } from '@renderer/components/ui/Button'
import { languageFor } from '@renderer/lib/monaco'
import { cn } from '@renderer/lib/cn'
import { changeMarkers } from '@renderer/lib/line-diff'
import { unwrap } from '@renderer/lib/query'
import { useAppSettings } from '@renderer/queries/settings'

type CodeEditor = Parameters<OnMount>[0]

const BADGE: Record<FileChange['status'], { letter: string; title: string }> = {
  added: { letter: 'A', title: 'Added' },
  modified: { letter: 'M', title: 'Changed' },
  deleted: { letter: 'D', title: 'Deleted' }
}

// Read-only on purpose: people look at the code here, and changes go through chat,
// so a stray keystroke can never break the site.
const NO_NODES: FileNode[] = []
const NO_CHANGES: ProjectChanges = { base: null, files: [] }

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

export function CodeView({ projectId }: { projectId: string }): React.JSX.Element {
  const { codeFontSize } = useAppSettings()
  const client = useQueryClient()
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(['src', 'src/components']))
  // Open tabs; the main page opens first so the editor is never empty. Their contents are
  // queries, refreshed when files change on disk (lib/query-events.ts).
  const [openPaths, setOpenPaths] = useState<string[]>(['src/App.tsx'])
  const [active, setActive] = useState<string | null>('src/App.tsx')
  // Change markers: what changed since the version before the AI's latest reply (or the
  // last saved version), refreshed whenever files or versions change.
  const [base, setBase] = useState<ChangeBase>('reply')
  const [showDiff, setShowDiff] = useState(false)
  const editorRef = useRef<CodeEditor | null>(null)
  const decorations = useRef<ReturnType<CodeEditor['createDecorationsCollection']> | null>(null)
  // Bumped when an editor mounts, so its markers are drawn.
  const [mounted, setMounted] = useState(0)

  const tree =
    useQuery({
      queryKey: ['code', projectId, 'tree'],
      queryFn: () => unwrap(window.forge.files.tree(projectId))
    }).data ?? NO_NODES
  const reads = useQueries({
    queries: openPaths.map((path) => ({
      queryKey: ['code', projectId, 'file', path],
      queryFn: async (): Promise<Omit<OpenFile, 'path'>> => {
        const res = await window.forge.files.read(projectId, path)
        return res.success
          ? { value: res.data, error: null }
          : { value: '', error: res.error.message }
      }
    }))
  })
  // A tab shows once its file has been read.
  const files: OpenFile[] = openPaths.flatMap((path, i) => {
    const read = reads[i]?.data
    return read ? [{ path, ...read }] : []
  })
  const changes =
    useQuery({
      queryKey: ['code', projectId, 'changes', base],
      queryFn: async (): Promise<ProjectChanges> => {
        const r = await window.forge.changes.list(projectId, base)
        return r.success ? r.data : NO_CHANGES
      }
    }).data ?? NO_CHANGES

  const open = (path: string): void => {
    setActive(path)
    setOpenPaths((ps) => (ps.includes(path) ? ps : [...ps, path]))
  }

  const close = (path: string): void => {
    const remaining = files.filter((f) => f.path !== path)
    setOpenPaths((ps) => ps.filter((p) => p !== path))
    if (active === path) setActive(remaining[remaining.length - 1]?.path ?? null)
  }

  const refresh = (): void => void client.invalidateQueries({ queryKey: ['code', projectId] })

  const byPath = useMemo(
    () => new Map(changes.files.map((f) => [f.path, f.status] as const)),
    [changes]
  )
  const current = files.find((f) => f.path === active) ?? null
  const status = current ? byPath.get(current.path) : undefined
  const theme = useResolvedTheme() === 'light' ? 'forge-light' : 'forge-dark'

  // The open file as it was in the base version (only for changed files; new files have
  // no base, they're all added).
  const baseText = useQuery({
    queryKey: ['code', projectId, 'base', changes.base, current?.path],
    queryFn: async (): Promise<string | null> => {
      const r = await window.forge.changes.baseFile(projectId, changes.base!, current!.path)
      return r.success ? r.data : null
    },
    enabled: !!current && !!changes.base && !!status && status !== 'added'
  }).data
  const hasCurrent = !!current
  const compareWith = useMemo(
    () =>
      hasCurrent && status === 'added'
        ? { text: null }
        : hasCurrent && status && baseText !== undefined
          ? { text: baseText }
          : null,
    [hasCurrent, status, baseText]
  )

  // Gutter markers: green added, blue changed, red triangle where lines were deleted.
  useEffect(() => {
    const editor = editorRef.current
    if (!editor || showDiff) return
    const marks =
      current && status && compareWith ? changeMarkers(compareWith.text, current.value) : []
    const list = marks.map((m) => ({
      range: { startLineNumber: m.start, startColumn: 1, endLineNumber: m.end, endColumn: 1 },
      options: { isWholeLine: true, linesDecorationsClassName: `cm-gutter cm-${m.kind}` }
    }))
    if (decorations.current) decorations.current.set(list)
    else decorations.current = editor.createDecorationsCollection(list)
  }, [current, status, compareWith, showDiff, mounted])

  return (
    <div className="tab-view active">
      <div className="code-split">
        <div className="explorer">
          <div className="pane-head">
            <span className="section-label title">Files</span>
            <IconButton title="Refresh" onClick={refresh}>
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
              onOpen={open}
              changes={byPath}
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
              <label className="ch-base" title="What the change markers compare with">
                Changes since
                <select value={base} onChange={(e) => setBase(e.target.value as ChangeBase)}>
                  <option value="reply">last AI reply</option>
                  <option value="saved">last saved version</option>
                </select>
              </label>
              <button
                type="button"
                className={cn('ch-toggle', showDiff && 'on')}
                disabled={!status || !compareWith}
                title={status ? 'Compare this file side by side' : 'This file has no changes'}
                onClick={() => setShowDiff((v) => !v)}
              >
                <Icon name="diff" size={12} /> {showDiff ? 'Hide changes' : 'Show changes'}
              </button>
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
            ) : current && showDiff && status && compareWith ? (
              <DiffEditor
                key={`diff:${current.path}`}
                language={languageFor(current.path)}
                original={compareWith.text ?? ''}
                modified={current.value}
                theme={theme}
                options={{
                  readOnly: true,
                  originalEditable: false,
                  renderSideBySide: true,
                  useInlineViewWhenSpaceIsLimited: true,
                  fontSize: codeFontSize,
                  fontFamily: 'SF Mono, Menlo, Monaco, Consolas, monospace',
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true
                }}
              />
            ) : current ? (
              <Editor
                key={current.path}
                path={current.path}
                language={languageFor(current.path)}
                value={current.value}
                theme={theme}
                onMount={(editor) => {
                  editorRef.current = editor
                  decorations.current = null
                  setMounted((n) => n + 1)
                }}
                options={{
                  readOnly: true,
                  domReadOnly: true,
                  readOnlyMessage: { value: 'Read only. Ask in chat to change the code.' },
                  fontSize: codeFontSize,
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
