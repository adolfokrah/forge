import { ChevronRight } from 'lucide-react'
import type { HostingStatus, PublishedSite } from '@shared/models'
import { Button } from '@renderer/components/ui/button'
import { DropdownMenuItem, DropdownMenuSeparator } from '@renderer/components/ui/dropdown-menu'
import { MenuHead } from '@renderer/components/menu/MenuHead'
import { MenuNote } from '@renderer/components/menu/MenuNote'
import { MenuTileItem } from '@renderer/components/menu/MenuTileItem'
import { liveLine, publishStatus, siteHost } from '../lib/publish-menu'

/**
 * The live site's menu (frames split-publish: .dd): its address and when it went live,
 * Publish changes, Visitors, your own domain, and Take offline.
 */
export function PublishMenu({
  site,
  status,
  busy,
  confirmOff,
  openSite,
  publish,
  openAnalytics,
  openDomains,
  unpublish
}: {
  site: PublishedSite
  status: HostingStatus
  busy: boolean
  confirmOff: boolean
  openSite: () => void
  publish: () => void
  openAnalytics: () => void
  openDomains: () => void
  unpublish: () => Promise<void>
}): React.JSX.Element {
  const note = publishStatus(status)
  return (
    <>
      <MenuHead
        icon="globe"
        title={siteHost(site)}
        sub={
          <>
            <span className="mr-[6px] inline-block size-[6px] rounded-full bg-brand align-[1px]" />
            {liveLine(site)}
          </>
        }
        linkTitle="Open site"
        onLink={openSite}
      />
      <MenuNote title={note.title}>{note.detail}</MenuNote>
      <div className="px-1 pt-1 pb-[2px]">
        <DropdownMenuItem asChild className="p-0 focus:bg-transparent">
          <Button
            className="h-9 w-full justify-center text-[14px] font-medium focus:bg-primary/90"
            onClick={publish}
          >
            Publish changes
          </Button>
        </DropdownMenuItem>
        <small className="mt-[6px] block text-center text-[12.5px] leading-[1.45] text-text-faint">
          Put your latest changes live.
        </small>
      </div>
      <DropdownMenuSeparator className="mx-1 my-[6px] bg-line" />
      <MenuTileItem
        icon="graph"
        title="Visitors"
        description="See who visits your site."
        trailing={<ChevronRight className="size-[14px] text-text-faint" strokeWidth={1.8} />}
        onSelect={openAnalytics}
      />
      <MenuTileItem
        icon="link"
        title="Your own domain"
        description="Use an address like yoursite.com"
        trailing={<ChevronRight className="size-[14px] text-text-faint" strokeWidth={1.8} />}
        onSelect={openDomains}
      />
      <DropdownMenuSeparator className="mx-1 my-[6px] bg-line" />
      <MenuTileItem
        quiet
        icon="circle-slash"
        title={confirmOff ? 'Click again to take it offline' : 'Take offline'}
        description="Takes the site offline and frees its address."
        disabled={busy}
        onSelect={(e) => {
          // The first click asks; the menu stays open for the second.
          if (!confirmOff) e.preventDefault()
          void unpublish()
        }}
      />
    </>
  )
}
