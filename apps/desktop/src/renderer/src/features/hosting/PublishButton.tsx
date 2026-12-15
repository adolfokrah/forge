import { createPortal } from 'react-dom'
import { Icon } from '@renderer/components/ui/Icon'
import { Button } from '@renderer/components/ui/WorkbenchButton'
import { useSiteMenu } from './hooks/useSiteMenu'
import { useSiteState } from './hooks/useSiteState'
import { useHostingActions } from './hooks/useHostingActions'
import { useProjects } from '@renderer/stores/projects'
import { SiteMenu } from './components/SiteMenu'
import { DomainsDialog } from './components/DomainsDialog'
import { PublishDialog } from './components/PublishDialog'

/** "Publish" in the project's tab bar; once live, the site's address with a small menu. */
export function PublishButton({ projectId }: { projectId: string }): React.JSX.Element | null {
  const { menu, setMenu, busy, confirmOff, menuRef, load, openMenu, unpublish } =
    useSiteMenu(projectId)
  const { status, dialog, setDialog, domains, setDomains, siteDomains, anchor, setAnchor, plan } =
    useSiteState(projectId, !!menu)
  const { openSite, openBilling } = useHostingActions()
  const publishing = useProjects((s) => !!s.publishing[projectId])

  if (!status) return null
  const site = status.site

  return (
    <span ref={setAnchor} className="pub-anchor">
      {publishing ? (
        // One publish at a time: the button waits with the dialog, which shows the steps.
        <Button style={{ height: 24 }} disabled title="Publishing…">
          <Icon name="loading" size={14} spin /> Publishing…
        </Button>
      ) : site && status.hasChanges ? (
        // Changes since the last publish: one click puts them live; the arrow has the rest.
        <span className="split-btn">
          <Button
            style={{ height: 24 }}
            title={`Put your latest changes live on ${site.url.replace('https://', '')}`}
            onClick={() => setDialog((d) => !d)}
          >
            <Icon name="rocket" size={14} /> Publish changes
          </Button>
          <Button
            style={{ height: 24 }}
            title="Site options"
            aria-label="Site options"
            onClick={(e) => openMenu(e)}
          >
            <Icon name="chevron-down" size={12} />
          </Button>
        </span>
      ) : site ? (
        <button
          type="button"
          className="pub-live"
          title={`Live and up to date: ${site.url}`}
          onClick={(e) => openMenu(e)}
        >
          <span className="dot" />
          Live
          <Icon name="chevron-down" size={12} />
        </button>
      ) : (
        <Button style={{ height: 24 }} onClick={() => setDialog((d) => !d)}>
          <Icon name="rocket" size={14} /> Publish
        </Button>
      )}
      {menu &&
        site &&
        createPortal(
          <SiteMenu
            menuRef={menuRef}
            menu={menu}
            site={site}
            siteDomains={siteDomains}
            plan={plan}
            busy={busy}
            confirmOff={confirmOff}
            setMenu={setMenu}
            openSite={() => void openSite(projectId)}
            openDialog={() => setDialog(true)}
            openDomains={() => setDomains(true)}
            openPlan={() => openBilling('plan')}
            unpublish={unpublish}
          />,
          document.body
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
    </span>
  )
}
