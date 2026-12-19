import { useMenu } from '../../hooks/useMenu'
import { Chevron, GridIcon, PageIcon, StyleIcon } from './mock-icons'

const PAGES = [
  { name: 'Menu page', count: 2, icon: PageIcon, on: false },
  { name: 'Homepage', count: 3, icon: PageIcon, on: true }
]
const FORGE_PAGES = [
  { name: 'Site style', count: 1, icon: StyleIcon },
  { name: 'Components', count: 22, icon: GridIcon }
]

/** The Design board's page switcher (top left of the board). */
export function PagePicker(): React.JSX.Element {
  const menu = useMenu<HTMLDivElement>()
  return (
    <div className="bpick" ref={menu.ref}>
      <button ref={menu.buttonRef} type="button" className={`bpb ${menu.open ? 'open' : ''}`} aria-expanded={menu.open} onClick={menu.toggle}>
        <PageIcon />Homepage<em>3</em><Chevron className="cv" />
      </button>
      {menu.open && (
        <div className="bpm" ref={menu.menuRef}>
          <div className="bpf">Find a page</div>
          <h6>Your pages</h6>
          {PAGES.map((p) => (
            <button key={p.name} type="button" className={`bpo ${p.on ? 'on' : ''}`} onClick={menu.close}>
              <p.icon /><span>{p.name}</span><em>{p.count}</em>{p.on && <i>✓</i>}
            </button>
          ))}
          <hr />
          <h6>Forge’s pages</h6>
          {FORGE_PAGES.map((p) => (
            <button key={p.name} type="button" className="bpo" onClick={menu.close}>
              <p.icon /><span>{p.name}</span><em>{p.count}</em>
            </button>
          ))}
          <hr />
          <button type="button" className="bpo add" onClick={menu.close}>＋<span>New page</span></button>
        </div>
      )}
    </div>
  )
}
