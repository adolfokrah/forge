import { DomainsDialog } from '@renderer/features/hosting/components/DomainsDialog'
import { FOUR_COLUMNS } from '../../lib/classes'
import { useHostingPage } from '../../hooks/useHostingPage'
import { PageHeader } from '../layout/PageHeader'
import { SettingsTable } from '../layout/SettingsTable'
import { SubHeading } from '../layout/SubHeading'
import { AddDomainButton } from './AddDomainButton'
import { DomainTableRow } from './DomainTableRow'
import { SiteTableRow } from './SiteTableRow'

/** Hosting & domains: every project's site, and the addresses people use to reach them. */
export function HostingPage(): React.JSX.Element {
  const page = useHostingPage()
  return (
    <>
      <PageHeader title="Hosting & domains">
        Your published sites and the addresses people use to reach them.
      </PageHeader>
      <SubHeading>Sites</SubHeading>
      {page.sites.length ? (
        <SettingsTable head={['Site', 'Plan', 'Status', '']} widths={FOUR_COLUMNS}>
          {page.sites.map((s) => (
            <SiteTableRow
              key={s.project.id}
              entry={s}
              pro={page.pro}
              onOpenSite={() => page.openSite(s.project.id)}
              onOpenProject={() => page.openProject(s.project.id)}
            />
          ))}
        </SettingsTable>
      ) : (
        <p className="text-[12.5px] text-text-faint">No projects yet.</p>
      )}
      {page.pro && page.published.length > 0 && (
        <>
          <SubHeading>Your domains</SubHeading>
          {page.domains.length > 0 && (
            <SettingsTable head={['Domain', 'Site', 'Status', '']} widths={FOUR_COLUMNS}>
              {page.domains.map(({ domain, entry }) => (
                <DomainTableRow
                  key={domain.hostname}
                  domain={domain}
                  siteName={entry.site?.name ?? entry.project.name}
                  onOpen={(anchor) => page.openDomains(entry.project.id, anchor)}
                />
              ))}
            </SettingsTable>
          )}
          <AddDomainButton
            sites={page.published}
            label={page.domains.length ? 'Add another domain' : 'Add a domain'}
            onPick={page.openDomains}
          />
        </>
      )}
      {page.dialog && (
        <DomainsDialog
          projectId={page.dialog.projectId}
          anchor={page.dialog.anchor}
          onClose={page.closeDomains}
        />
      )}
    </>
  )
}
