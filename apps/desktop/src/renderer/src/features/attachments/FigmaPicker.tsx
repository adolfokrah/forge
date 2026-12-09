import { useMemo, useState } from 'react'
import { useQueries, useQuery } from '@tanstack/react-query'
import { unwrap } from '@renderer/lib/query'
import type { FigmaScreen } from '@shared/models'
import { MAX_ATTACHMENTS } from '@shared/constants'
import { Icon } from '@renderer/components/ui/Icon'
import { Button, IconButton } from '@renderer/components/ui/Button'
import { cn } from '@renderer/lib/cn'
import { addFigma, openFigma, useDrafts } from './useAttachments'
import { COMPUTER } from '../../lib/osWords'

const THUMB_CONCURRENCY = 3

const KINDS: { id: FigmaScreen['kind']; label: string }[] = [
  { id: 'website', label: 'Website pages' },
  { id: 'phone', label: 'Phone screens' },
  { id: 'other', label: 'Other designs' },
  { id: 'component', label: 'Components' }
]

/** Runs at most `n` jobs at once, in the order they were asked for. */
function limiter(n: number): <T>(job: () => Promise<T>) => Promise<T> {
  let running = 0
  const waiting: (() => void)[] = []
  return async (job) => {
    if (running >= n) await new Promise<void>((go) => waiting.push(go))
    running++
    try {
      return await job()
    } finally {
      running--
      waiting.shift()?.()
    }
  }
}
const thumbSlot = limiter(THUMB_CONCURRENCY)

/** Screen pictures load a few at a time, in list order, and are kept while the file is open. */
function useThumbnails(path: string, ids: string[]): Record<string, string | null> {
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: ['figma', path, 'thumb', id],
      queryFn: () =>
        thumbSlot(async () => {
          const res = await window.forge.figma.thumbnail(path, id)
          return res.success ? res.data : null
        }),
      staleTime: Infinity
    }))
  })
  const thumbs: Record<string, string | null> = {}
  ids.forEach((id, i) => {
    if (results[i]?.isSuccess) thumbs[id] = results[i].data ?? null
  })
  return thumbs
}

/** Pick which screens of a .fig file to build. Opened by choosing or dropping a .fig. */
export function FigmaPicker({ scope }: { scope: string }): React.JSX.Element | null {
  const path = useDrafts((s) => s.figma[scope] ?? null)
  return path ? <Picker key={path} scope={scope} path={path} /> : null
}

function Picker({ scope, path }: { scope: string; path: string }): React.JSX.Element {
  const fileQ = useQuery({
    queryKey: ['figma', path, 'screens'],
    queryFn: () => unwrap(window.forge.figma.screens(path)),
    staleTime: Infinity
  })
  const file = fileQ.data ?? null
  const error = fileQ.error?.message ?? null
  const [query, setQuery] = useState('')
  const [picked, setPicked] = useState<string[]>([])
  const [kind, setKind] = useState<FigmaScreen['kind'] | null>(null)
  const counts = useMemo(() => {
    const c: Record<FigmaScreen['kind'], number> = { website: 0, phone: 0, other: 0, component: 0 }
    for (const s of file?.screens ?? []) c[s.kind]++
    return c
  }, [file])
  // Open on the kind most likely to be what gets built: website pages, then phone screens.
  const tab = kind ?? KINDS.find((k) => counts[k.id] > 0)?.id ?? 'website'
  const close = (): void => openFigma(scope, null)

  const shown = useMemo(
    () =>
      (file?.screens ?? []).filter(
        (s) =>
          // A search looks through every kind; otherwise show the open tab.
          (query ? true : s.kind === tab) &&
          `${s.page} ${s.name} ${s.hint ?? ''}`.toLowerCase().includes(query.toLowerCase())
      ),
    [file, query, tab]
  )
  const ids = useMemo(() => shown.slice(0, 60).map((s) => s.id), [shown])
  const thumbs = useThumbnails(path, ids)

  const toggle = (id: string): void =>
    setPicked((p) =>
      p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX_ATTACHMENTS ? [...p, id] : p
    )

  const attach = (): void => {
    if (!file) return
    const screens = file.screens.filter((s) => picked.includes(s.id))
    addFigma(scope, {
      path,
      name: file.name,
      screens: screens.map((s) => ({ id: s.id, name: s.name })),
      preview: thumbs[screens[0]?.id] ?? null
    })
    close()
  }

  return (
    <div className="modal-overlay open">
      <div className="modal figma-modal" role="dialog" aria-labelledby="figma-t">
        <div className="modal-head">
          <Icon name="symbol-color" size={20} />
          <h2 className="h2" id="figma-t">
            {file ? file.name : 'Figma design'}
          </h2>
          <IconButton title="Close" onClick={close}>
            <Icon name="close" />
          </IconButton>
        </div>
        <div className="modal-body">
          {!file && !error && (
            <div className="thinking">
              <Icon name="loading" spin /> Reading the design… (the first time, Forge also sets up
              its Figma reader)
            </div>
          )}
          {error && <div className="msg-error">{error}</div>}
          {file && (
            <>
              <p className="muted" style={{ margin: 0 }}>
                Pick the screens to build (up to {MAX_ATTACHMENTS}). Forge gives the AI their
                layout, text, colours, fonts, images and icons.
              </p>
              <input
                className="input"
                style={{ height: 28 }}
                autoFocus
                placeholder={`Search ${file.screens.length} screens`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {!query && (
                <div className="figma-tabs" role="tablist">
                  {KINDS.filter((k) => counts[k.id] > 0).map((k) => (
                    <button
                      key={k.id}
                      type="button"
                      role="tab"
                      aria-selected={tab === k.id}
                      className={cn('figma-tab', tab === k.id && 'on')}
                      onClick={() => setKind(k.id)}
                    >
                      {k.label} <span className="count">{counts[k.id]}</span>
                    </button>
                  ))}
                  {picked.length > 0 && (
                    <span className="figma-picked">{picked.length} picked</span>
                  )}
                </div>
              )}
              <div className="figma-grid">
                {shown.slice(0, 60).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={cn('figma-screen', picked.includes(s.id) && 'on')}
                    aria-pressed={picked.includes(s.id)}
                    onClick={() => toggle(s.id)}
                  >
                    <span className="figma-thumb">
                      {thumbs[s.id] ? (
                        <img src={thumbs[s.id]!} alt="" />
                      ) : thumbs[s.id] === undefined ? (
                        <Icon name="loading" spin />
                      ) : (
                        <Icon name="symbol-color" />
                      )}
                      {picked.includes(s.id) && (
                        <Icon name="pass-filled" className="figma-check" size={18} />
                      )}
                    </span>
                    <span className="figma-name">{s.name}</span>
                    {s.hint && <span className="figma-hint">“{s.hint}”</span>}
                    <small>
                      {s.page} · {s.width}×{s.height}
                    </small>
                  </button>
                ))}
              </div>
              {shown.length > 60 && (
                <small className="muted">
                  Showing 60 of {shown.length}. Search to find others.
                </small>
              )}
              {!shown.length && <small className="muted">No screens match.</small>}
            </>
          )}
        </div>
        <div className="modal-foot">
          <span className="left">
            <Icon name="lock" size={14} />
            Read on this {COMPUTER}. Nothing is sent to Figma.
          </span>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button disabled={!picked.length} onClick={attach}>
            Attach {picked.length > 1 ? `${picked.length} screens` : 'screen'}
          </Button>
        </div>
      </div>
    </div>
  )
}
