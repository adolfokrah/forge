import { useEffect, useRef, useState } from 'react'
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
  const [path, setPath] = useState('/')
  const [pages, setPages] = useState<string[]>(['/'])
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  // Follow the site as people click around it.
  useEffect(() => {
    if (!active) return
    let alive = true
    const read = async (): Promise<void> => {
      const res = await window.forge.preview.page(projectId)
      if (!alive || !res.success || !res.data) return
      setPath(res.data.path || '/')
      setPages((prev) => [...new Set([...prev, ...res.data!.pages])].sort())
    }
    void read()
    const t = setInterval(() => void read(), 1500)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [projectId, active])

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
    setPath(target)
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
