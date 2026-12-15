import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@renderer/components/ui/dropdown-menu'
import { PaneMenuTrigger } from '@renderer/components/menu/PaneMenuTrigger'
import { useSiteMenu } from './hooks/useSiteMenu'
import { useSiteState } from './hooks/useSiteState'
import { useHostingActions } from './hooks/useHostingActions'
import { useProjects } from '@renderer/stores/projects'
import { PublishMenu } from './components/PublishMenu'
import { DomainsDialog } from './components/DomainsDialog'
import { PublishDialog } from './components/PublishDialog'

/** Publish in the pane's tab row: the first publish, then the live site's menu. */
export function PublishButton({
  projectId,
  openAnalytics
}: {
  projectId: string
  /** Visitors in the menu opens the Analytics tab. */
  openAnalytics: () => void
}): React.JSX.Element | null {
  const { open, onOpenChange, busy, confirmOff, load, unpublish } = useSiteMenu(projectId)
  const { status, dialog, setDialog, domains, setDomains, anchor, setAnchor } =
    useSiteState(projectId)
  const { openSite } = useHostingActions()
  const publishing = useProjects((s) => !!s.publishing[projectId])

  if (!status) return null
  const site = status.site

  return (
    <>
      {publishing ? (
        // One publish at a time: the button waits with the dialog, which shows the steps.
        <PaneMenuTrigger
          ref={setAnchor}
          solid
          busy
          icon="globe"
          label="Publishing…"
          chevron={false}
          disabled
        />
      ) : site ? (
        <DropdownMenu open={open} onOpenChange={onOpenChange}>
          <DropdownMenuTrigger asChild>
            <PaneMenuTrigger ref={setAnchor} solid icon="globe" label="Publish" title={site.url} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className="w-[320px] p-[6px]">
            <PublishMenu
              site={site}
              status={status}
              busy={busy}
              confirmOff={confirmOff}
              openSite={() => void openSite(projectId)}
              publish={() => setDialog(true)}
              openAnalytics={openAnalytics}
              openDomains={() => setDomains(true)}
              unpublish={unpublish}
            />
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <PaneMenuTrigger
          ref={setAnchor}
          solid
          icon="globe"
          label="Publish"
          chevron={false}
          title="Put your site on the internet"
          onClick={() => setDialog((d) => !d)}
        />
      )}
      {domains && (
        <DomainsDialog projectId={projectId} anchor={anchor} onClose={() => setDomains(false)} />
      )}
      {dialog && (
        <PublishDialog
          projectId={projectId}
          status={status}
          anchor={anchor}
          onClose={() => setDialog(false)}
          onDone={load}
        />
      )}
    </>
  )
}
