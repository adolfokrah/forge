import { Icon } from '@renderer/components/ui/Icon'
import { label } from './lib/pages'
import { usePagePickerMenu } from './hooks/usePagePickerMenu'
import { usePreviewPage } from './hooks/usePreviewPage'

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
  const { path, pages } = usePreviewPage(projectId, active)
  const { open, setOpen, typed, setTyped, ref, go } = usePagePickerMenu(projectId, pages)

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
