import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { queryClient } from '@renderer/lib/query'

const FIRST_PAGE = { path: '/', pages: ['/'] }
import { Icon } from '@renderer/components/ui/Icon'

const label = (path: string): string => (path === '/' || path === '' ? 'Home' : path)

/**
 * The page switcher in the address bar: shows which page of the site is open and
 * lists the pages it links to. Typing a path (like /about) goes there too.
 */
export function PagePicker({
  projectId,
  active
}: {
  projectId: string
  active: boolean
}): React.JSX.Element {
  // Follows the site as people click around it: asked every 1.5 s while the preview shows.
  // Pages seen are kept and added to, so the list grows as people visit more.
  const key = ['preview', projectId, 'page']
  const page = useQuery({
    queryKey: key,
    queryFn: async (): Promise<{ path: string; pages: string[] }> => {
      const before = queryClient.getQueryData<{ path: string; pages: string[] }>(key)
      const res = await window.forge.preview.page(projectId)
      if (!res.success || !res.data) return before ?? FIRST_PAGE
      return {
        path: res.data.path || '/',
        pages: [...new Set([...(before?.pages ?? ['/']), ...res.data.pages])].sort()
      }
    },
    enabled: active,
    refetchInterval: 1500,
    refetchOnWindowFocus: false
  }).data
  const path = page?.path ?? '/'
  const pages = page?.pages ?? FIRST_PAGE.pages
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: MouseEvent | KeyboardEvent): void => {
      if (
        e instanceof KeyboardEvent ? e.key === 'Escape' : !ref.current?.contains(e.target as Node)
      )
        setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const go = (p: string): void => {
    const target = p.startsWith('/') ? p : `/${p}`
    setOpen(false)
    setTyped('')
    queryClient.setQueryData(key, { path: target, pages })
    void window.forge.preview.go(projectId, target)
  }

  return (
    <div className="model-picker page-picker" ref={ref}>
      <button
        type="button"
        className="page-pick"
        title="Switch page"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={!active}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="file" size={12} />
        {label(path)}
        <Icon name="chevron-down" size={12} />
      </button>
      {open && (
        <div className="menu page-menu" role="listbox">
          <div className="menu-label">Pages</div>
          {pages.map((p) => (
            <button
              key={p}
              type="button"
              role="option"
              aria-selected={p === path}
              className="menu-row"
              onClick={() => go(p)}
            >
              <Icon name={p === '/' ? 'home' : 'file'} size={14} />
              <span className="menu-text mono">{label(p)}</span>
              {p === path && <Icon name="check" size={14} />}
            </button>
          ))}
          <form
            className="page-go"
            onSubmit={(e) => {
              e.preventDefault()
              if (typed.trim()) go(typed.trim())
            }}
          >
            <input
              className="input mono"
              placeholder="/about"
              aria-label="Go to page"
              value={typed}
              onChange={(e) => setTyped(e.target.value.replace(/\s/g, ''))}
            />
          </form>
        </div>
      )}
    </div>
  )
}
