import { CaretDown, CaretRight, ChartLine, Globe, Link, Prohibit } from '@phosphor-icons/react'
import { useMenu } from '../../hooks/useMenu'
import { useMockPublish } from '../../hooks/useMockPublish'
import { PANE_BUTTON, PANE_SOLID } from './classes'
import { MenuHead, MenuNote, MenuTileItem, PANE_MENU, PANE_MENU_LINE } from './PaneMenuParts'

/** Publish in the pane's tab row and the live site's menu, like the app's: address, status, Publish changes, Visitors, domain, Take offline. */
export function MockPublishMenu(): React.JSX.Element {
  const menu = useMenu<HTMLSpanElement>()
  const p = useMockPublish()

  if (!p.live)
    return (
      <button type="button" className={`${PANE_BUTTON} ${PANE_SOLID}`} title="Put your site on the internet" onClick={p.publish}>
        <Globe /> Publish
      </button>
    )

  return (
    <span className="relative inline-flex" ref={menu.ref}>
      <button
        ref={menu.buttonRef}
        type="button"
        aria-expanded={menu.open}
        onClick={() => {
          menu.toggle()
          p.resetConfirm()
        }}
        className={`${PANE_BUTTON} ${PANE_SOLID} ${menu.open ? 'shadow-[0_0_0_3px_rgb(255_255_255/0.2)]' : ''}`}
        title="https://strada.forge-app.site"
      >
        <Globe /> Publish <CaretDown className="size-[10px]!" />
      </button>
      {menu.open && (
        <div ref={menu.menuRef} className={PANE_MENU}>
          <MenuHead
            icon={Globe}
            title="strada.forge-app.site"
            sub={
              <>
                <span className="mr-[6px] inline-block size-[6px] rounded-full bg-(--am-brand) align-[1px]" />
                Live · published {p.publishedAt}
              </>
            }
            link="Open site"
          />
          {p.hasChanges ? (
            <MenuNote title="Changes since the last publish">Your site doesn’t have them yet.</MenuNote>
          ) : (
            <MenuNote title="Your site is up to date">It has your latest changes.</MenuNote>
          )}
          <div className="px-1 pt-1 pb-[2px]">
            <button
              type="button"
              disabled={!p.hasChanges}
              onClick={p.publish}
              className="h-9 w-full rounded-[8px] bg-(--am-paper) text-[14px] font-medium text-(--am-ink) hover:bg-white/90 disabled:opacity-50"
            >
              Publish changes
            </button>
            {p.hasChanges && (
              <small className="mt-[6px] block text-center text-[12.5px] leading-[1.45] text-(--am-faint)">
                Put your latest changes live.
              </small>
            )}
          </div>
          <div className={PANE_MENU_LINE} />
          <MenuTileItem icon={ChartLine} title="Visitors" description="See who visits your site." trailing={<CaretRight className="size-[14px] text-(--am-faint)" />} />
          <MenuTileItem icon={Link} title="Your own domain" description="Use an address like yoursite.com" trailing={<CaretRight className="size-[14px] text-(--am-faint)" />} />
          <div className={PANE_MENU_LINE} />
          <MenuTileItem
            quiet
            icon={Prohibit}
            title={p.confirmOff ? 'Click again to take it offline' : 'Take offline'}
            description="Takes the site offline and frees its address."
            onClick={() => {
              if (p.confirmOff) menu.close()
              p.takeOffline()
            }}
          />
        </div>
      )}
    </span>
  )
}
